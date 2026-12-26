from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    supabase_url: str = Field(alias='SUPABASE_URL')
    supabase_service_role_key: str = Field(alias='SUPABASE_SERVICE_ROLE_KEY')
    worker_secret: str = Field(alias='WORKER_SECRET')
    db_schema: str = Field(default='bza_public', alias='DB_SCHEMA')

    openai_api_key: str | None = Field(default=None, alias='OPENAI_API_KEY')
    output_bucket: str = Field(default='documents', alias='OUTPUT_BUCKET')
    marker_timeout_seconds: int = Field(default=1800, alias='MARKER_TIMEOUT_SECONDS')
    max_file_mb: int = Field(default=250, alias='MAX_FILE_MB')

    # Public Cloud Run service URL, for example https://marker-readable-worker-xyz.a.run.app.
    worker_url: str | None = Field(default=None, alias='WORKER_URL')

    # Cloud Tasks configuration. The Cloud Run worker creates HTTP tasks in this queue.
    cloud_tasks_project_id: str | None = Field(default=None, alias='CLOUD_TASKS_PROJECT_ID')
    cloud_tasks_location: str = Field(default='us-central1', alias='CLOUD_TASKS_LOCATION')
    cloud_tasks_queue: str = Field(default='document-processing', alias='CLOUD_TASKS_QUEUE')
    cloud_tasks_target_url: str | None = Field(default=None, alias='CLOUD_TASKS_TARGET_URL')
    cloud_tasks_oidc_audience: str | None = Field(default=None, alias='CLOUD_TASKS_OIDC_AUDIENCE')
    cloud_tasks_invoker_service_account: str | None = Field(
        default=None,
        alias='CLOUD_TASKS_INVOKER_SERVICE_ACCOUNT',
    )
    cloud_tasks_dispatch_deadline_seconds: int = Field(
        default=1800,
        alias='CLOUD_TASKS_DISPATCH_DEADLINE_SECONDS',
    )
    cloud_tasks_max_attempts: int = Field(default=5, alias='CLOUD_TASKS_MAX_ATTEMPTS')
    cloud_tasks_task_prefix: str = Field(default='document-job', alias='CLOUD_TASKS_TASK_PREFIX')

    # Local development escape hatch. Keep false in production.
    allow_process_task_with_worker_secret: bool = Field(
        default=False,
        alias='ALLOW_PROCESS_TASK_WITH_WORKER_SECRET',
    )

    # Marker options. Disable image extraction by default to keep the first deployment simple.
    # Set to false if you want image assets uploaded under processed/<job_id>/assets.
    marker_disable_image_extraction: bool = Field(default=True, alias='MARKER_DISABLE_IMAGE_EXTRACTION')
    marker_use_llm: bool = Field(default=False, alias='MARKER_USE_LLM')
    torch_device: str | None = Field(default=None, alias='TORCH_DEVICE')

    # Nougat options. When enabled, Nougat (Meta's scientific OCR model) is used as the
    # default processor for scanned PDFs instead of marker_single. Nougat outputs Mathpix
    # Markdown with LaTeX math ($...$, $$...$$) — ideal for papers and textbooks.
    # Set USE_NOUGAT=false to fall back to marker_single for all scanned PDFs.
    use_nougat: bool = Field(default=True, alias='USE_NOUGAT')
    nougat_checkpoint: str = Field(default='facebook/nougat-base', alias='NOUGAT_CHECKPOINT')
    nougat_timeout_seconds: int = Field(default=3600, alias='NOUGAT_TIMEOUT_SECONDS')
    nougat_batchsize: int = Field(default=1, alias='NOUGAT_BATCHSIZE')
    # Operator-set price per page, before markup. Unset records the job at zero, flagged
    # `unmetered`, the same rule as UNIT_PRICE_VARS in frontend/lib/apiCost.ts.
    nougat_page_usd: float | None = Field(default=None, ge=0, alias='NOUGAT_PAGE_USD')

    def process_task_url(self) -> str:
        if self.cloud_tasks_target_url:
            return self.cloud_tasks_target_url
        if self.worker_url:
            return self.worker_url.rstrip('/') + '/process-task'
        raise ValueError('Set CLOUD_TASKS_TARGET_URL or WORKER_URL')

    def process_task_audience(self) -> str:
        return self.cloud_tasks_oidc_audience or self.process_task_url()


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
