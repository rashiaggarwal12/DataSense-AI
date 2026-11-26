import os

from fastapi import APIRouter, File, HTTPException, UploadFile

from core.dataset_manager import DatasetManager
from core.schema_engine import SchemaEngine
from storage.session_manager import SessionManager

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

# Datasets are held in memory, so very large files could exhaust the
# server (especially on small hosting plans). Override with MAX_UPLOAD_MB.
MAX_UPLOAD_MB = float(os.getenv("MAX_UPLOAD_MB", "50"))
MAX_UPLOAD_BYTES = int(MAX_UPLOAD_MB * 1024 * 1024)


def _file_size(upload: UploadFile) -> int:
    upload.file.seek(0, os.SEEK_END)
    size = upload.file.tell()
    upload.file.seek(0)
    return size


@router.post("/")
def upload_dataset(file: UploadFile = File(...)):
    size = _file_size(file)

    if size == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    if size > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=(
                f"File is too large ({size / 1024 / 1024:.1f} MB). "
                f"The limit is {MAX_UPLOAD_MB:g} MB."
            ),
        )

    try:
        dataset = DatasetManager.load_dataset(
            file=file.file,
            filename=file.filename,
        )
        dataset = SchemaEngine.generate(dataset)
    except ValueError as error:
        # Unsupported format / unreadable file: the user's input, not a server bug.
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail="Couldn't read that file. Make sure it's a valid CSV or Excel file.",
        ) from error

    if dataset.dataframe.empty:
        raise HTTPException(status_code=400, detail="The file has no data rows.")

    session_id = SessionManager.save(dataset)

    return {
        "status": "success",
        "session_id": session_id,
        "filename": dataset.filename,
        "rows": len(dataset.dataframe),
        "columns": len(dataset.dataframe.columns),
        "schema_columns": len(dataset.schema)
    }
