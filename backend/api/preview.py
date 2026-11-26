import json

from fastapi import APIRouter, HTTPException, Query

from storage.session_manager import SessionManager

router = APIRouter(
    prefix="/preview",
    tags=["Preview"],
)


@router.get("/{session_id}")
def preview_dataset(
    session_id: str,
    rows: int = Query(5, ge=1, le=50),
):
    """
    Returns the first rows of an uploaded dataset.

    Read-only: unlike /query and /chat, this does not touch the
    session's analytical context, so follow-up questions still refer
    to the user's last real analysis.
    """

    dataset = SessionManager.get(session_id)

    if dataset is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found.",
        )

    head = dataset.dataframe.head(rows)

    # to_json handles NaN -> null, numpy scalars and timestamps.
    records = json.loads(
        head.to_json(orient="records", date_format="iso")
    )

    return {
        "columns": [str(c) for c in head.columns],
        "rows": records,
        "total_rows": len(dataset.dataframe),
    }
