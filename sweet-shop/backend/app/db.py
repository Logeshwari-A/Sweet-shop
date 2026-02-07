from .core import settings
from bson import ObjectId

if not settings.USE_IN_MEMORY_DB:
    from motor.motor_asyncio import AsyncIOMotorClient
    from pymongo.errors import ConfigurationError
    _uri = settings.MONGO_URI or ""
    if _uri.startswith("mongodb+srv://"):
        import certifi
        client = AsyncIOMotorClient(
            _uri,
            tls=True,
            tlsCAFile=certifi.where(),
            tlsAllowInvalidHostnames=True,
            serverSelectionTimeoutMS=30000,
        )
    else:
        client = AsyncIOMotorClient(_uri, serverSelectionTimeoutMS=30000)
    try:
        db = client.get_default_database()
    except ConfigurationError:
        db = client[settings.DB_NAME]
    users_collection = db.get_collection("users")
    sweets_collection = db.get_collection("sweets")
    orders_collection = db.get_collection("orders")
else:
    class _InsertResult:
        def __init__(self, inserted_id):
            self.inserted_id = inserted_id

    class _DeleteResult:
        def __init__(self, deleted_count):
            self.deleted_count = deleted_count

    class MemoryCollection:
        def __init__(self):
            self._store = {}

        async def insert_one(self, doc):
            _id = doc.get("_id") or ObjectId()
            doc["_id"] = _id
            self._store[_id] = dict(doc)
            return _InsertResult(_id)

        async def find_one(self, query):
            if not query:
                return None
            key, value = next(iter(query.items()))
            for d in self._store.values():
                if key == "_id":
                    if d.get("_id") == value:
                        return dict(d)
                else:
                    if d.get(key) == value:
                        return dict(d)
            return None

        async def find_one_and_update(self, query, update, upsert=False):
            key, value = next(iter(query.items()))
            target_id = None
            for _id, d in self._store.items():
                if (key == "_id" and _id == value) or d.get(key) == value:
                    target_id = _id
                    break
            if target_id is None:
                return None
            set_data = update.get("$set") or {}
            self._store[target_id].update(set_data)
            return dict(self._store[target_id])

        async def update_one(self, query, update):
            key, value = next(iter(query.items()))
            set_data = update.get("$set") or {}
            for _id, d in self._store.items():
                if (key == "_id" and _id == value) or d.get(key) == value:
                    self._store[_id].update(set_data)
                    return

        async def delete_one(self, query):
            key, value = next(iter(query.items()))
            to_delete = None
            for _id, d in self._store.items():
                if (key == "_id" and _id == value) or d.get(key) == value:
                    to_delete = _id
                    break
            if to_delete is None:
                return _DeleteResult(0)
            del self._store[to_delete]
            return _DeleteResult(1)

        async def delete_many(self, query):
            self._store.clear()

        def find(self, query=None):
            async def _iter():
                for d in self._filter(query):
                    yield dict(d)
            return _iter()

        def _filter(self, query):
            if not query:
                return list(self._store.values())
            items = []
            for d in self._store.values():
                if self._match(d, query):
                    items.append(d)
            return items

        def _match(self, d, query):
            for k, v in (query or {}).items():
                if isinstance(v, dict):
                    if k == "name" and "$regex" in v:
                        term = v["$regex"]
                        opts = v.get("$options", "")
                        hay = d.get("name", "")
                        if "i" in opts:
                            hay = hay.lower()
                            term = term.lower()
                        if term not in hay:
                            return False
                    elif k == "price":
                        price = d.get("price")
                        gte = v.get("$gte")
                        lte = v.get("$lte")
                        if gte is not None and (price is None or price < gte):
                            return False
                        if lte is not None and (price is None or price > lte):
                            return False
                    else:
                        return False
                else:
                    if d.get(k) != v:
                        return False
            return True

    users_collection = MemoryCollection()
    sweets_collection = MemoryCollection()
    orders_collection = MemoryCollection()
