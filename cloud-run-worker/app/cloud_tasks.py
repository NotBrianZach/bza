from __future__ import annotations

import json
import re
from dataclasses import dataclass

from google.api_core.exceptions import AlreadyExists
from google.cloud import tasks_v2
from google.protobuf import duration_pb2

from .config import Settings

_TASK_ID_SAFE = re.compile(r'[^A-Za-z0-9_-]+')


@dataclass(frozen=True)
class EnqueueResult:
    task_name: str
    target_url: str
    already_exists: bool = False


def _require(value: str | None, name: str) -> str:
    if not value:
        raise ValueError(f'Missing required Cloud Tasks setting: {name}')
    return value


def _task_id_for_job(settings: Settings, job_id: str) -> str:
    # Cloud Tasks task IDs support letters, numbers, underscores, and hyphens.
    safe_job_id = _TASK_ID_SAFE.sub('-', job_id).strip('-')
    return f'{settings.cloud_tasks_task_prefix}-{safe_job_id}'


def enqueue_document_job(settings: Settings, job_id: str) -> EnqueueResult:
    """Create one durable Cloud Task for a document job.

    The task ID is deterministic, so repeated /enqueue calls for the same job are
    idempotent while the task exists. If you want manual reprocessing after a task
    has fully exhausted, create a new document_jobs row or change the task prefix.
    """
    project_id = _require(settings.cloud_tasks_project_id, 'CLOUD_TASKS_PROJECT_ID')
    location = _require(settings.cloud_tasks_location, 'CLOUD_TASKS_LOCATION')
    queue = _require(settings.cloud_tasks_queue, 'CLOUD_TASKS_QUEUE')
    service_account_email = _require(
        settings.cloud_tasks_invoker_service_account,
        'CLOUD_TASKS_INVOKER_SERVICE_ACCOUNT',
    )

    target_url = settings.process_task_url()
    audience = settings.process_task_audience()

    client = tasks_v2.CloudTasksClient()
    parent = client.queue_path(project_id, location, queue)
    task_id = _task_id_for_job(settings, job_id)
    task_name = client.task_path(project_id, location, queue, task_id)

    dispatch_deadline = duration_pb2.Duration()
    dispatch_deadline.seconds = settings.cloud_tasks_dispatch_deadline_seconds

    body = json.dumps({'job_id': job_id}, separators=(',', ':')).encode('utf-8')

    task = tasks_v2.Task(
        name=task_name,
        http_request=tasks_v2.HttpRequest(
            http_method=tasks_v2.HttpMethod.POST,
            url=target_url,
            headers={'Content-Type': 'application/json'},
            body=body,
            oidc_token=tasks_v2.OidcToken(
                service_account_email=service_account_email,
                audience=audience,
            ),
        ),
        dispatch_deadline=dispatch_deadline,
    )

    try:
        created = client.create_task(request={'parent': parent, 'task': task})
        return EnqueueResult(task_name=created.name, target_url=target_url, already_exists=False)
    except AlreadyExists:
        return EnqueueResult(task_name=task_name, target_url=target_url, already_exists=True)
