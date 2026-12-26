from __future__ import annotations

import json
import re
from typing import Any

from supabase import Client, ClientOptions, create_client

from .config import Settings


def _patch_supabase_key_validation() -> None:
    """supabase-py 2.x validates keys with a JWT regex that rejects the newer
    sb_secret_/sb_publishable_ key format.  Patch the re reference used inside
    the sync and async client modules so that sb_ keys pass the check."""
    class _RelaxedRe:
        _JWT_PAT = r"A-Za-z0-9-_="  # fragment that identifies the supabase JWT check

        def __getattr__(self, name: str):
            return getattr(re, name)

        def match(self, pattern, string, *args, **kwargs):  # type: ignore[override]
            if (
                isinstance(string, str)
                and string.startswith("sb_")
                and self._JWT_PAT in str(pattern)
            ):
                return True  # accept new-format keys
            return re.match(pattern, string, *args, **kwargs)

    patched = _RelaxedRe()
    for mod_path in (
        "supabase._sync.client",
        "supabase._async.client",
    ):
        try:
            import importlib
            mod = importlib.import_module(mod_path)
            mod.re = patched  # type: ignore[attr-defined]
        except Exception:
            pass


_patch_supabase_key_validation()


def get_supabase(settings: Settings) -> Client:
    # The app's tables live in bza_public, not public (bza supabase/setup/57).
    return create_client(
        settings.supabase_url,
        settings.supabase_service_role_key,
        options=ClientOptions(schema=settings.db_schema),
    )


def get_job(client: Client, job_id: str) -> dict[str, Any]:
    response = client.table('document_jobs').select('*').eq('id', job_id).single().execute()
    if not response.data:
        raise RuntimeError(f'document_jobs row not found for id={job_id}')
    return response.data


def update_job(client: Client, job_id: str, **fields: Any) -> None:
    client.table('document_jobs').update(fields).eq('id', job_id).execute()


def download_storage_bytes(client: Client, bucket: str, path: str) -> bytes:
    data = client.storage.from_(bucket).download(path)
    if isinstance(data, bytes):
        return data
    if isinstance(data, bytearray):
        return bytes(data)
    # Some versions return a response-like object.
    if hasattr(data, 'content'):
        return data.content
    raise TypeError(f'Unexpected storage download response type: {type(data)!r}')


def upload_bytes(
    client: Client,
    bucket: str,
    path: str,
    data: bytes,
    content_type: str = 'application/octet-stream',
) -> None:
    try:
        client.storage.from_(bucket).upload(
            path,
            data,
            file_options={'content-type': content_type, 'upsert': 'true'},
        )
    except Exception:
        # Older storage API versions sometimes require remove-before-upload for upsert-like behavior.
        try:
            client.storage.from_(bucket).remove([path])
        except Exception:
            pass
        client.storage.from_(bucket).upload(
            path,
            data,
            file_options={'content-type': content_type},
        )


def upload_text(client: Client, bucket: str, path: str, text: str, content_type: str) -> None:
    upload_bytes(client, bucket, path, text.encode('utf-8'), content_type)


def upload_json(client: Client, bucket: str, path: str, value: Any) -> None:
    upload_text(
        client,
        bucket,
        path,
        json.dumps(value, ensure_ascii=False, indent=2),
        'application/json; charset=utf-8',
    )
