from fastapi import APIRouter, Depends
from config.database import get_supabase
from utils.security import require_admin

router = APIRouter(
    prefix="/admin",
    tags=["Administration"]
)


@router.get("/overview")
def admin_overview(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    def count(table, filters=None):

        query = db.table(table).select(
            "*", count="exact", head=True
        )

        for key, value in (filters or {}).items():
            query = query.eq(key, value)

        result = query.execute()

        return result.count or 0

    return {
        "total_users": count("profiles"),
        "total_properties": count("properties"),
        "published_properties": count(
            "properties", {"status": "published"}
        ),
        "total_enquiries": count("enquiries"),
        "pending_verifications": count(
            "verification_requests", {"status": "pending"}
        ),
        "ai_activities": count("ai_activity_logs"),
        "ai_failures": count(
            "ai_activity_logs", {"status": "failed"}
        ),
        "open_reports": count(
            "reports", {"status": "pending"}
        )
    }


@router.get("/users")
def admin_users(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    result = db.table("profiles").select(
        "id,full_name,role,created_at"
    ).order(
        "created_at", desc=True
    ).limit(100).execute()

    return {"records": result.data}


@router.get("/properties")
def admin_properties(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    result = db.table("properties").select(
        "id,title,city,locality,price,listing_type,status,created_at"
    ).order(
        "created_at", desc=True
    ).limit(100).execute()

    return {"records": result.data}


@router.get("/enquiries")
def admin_enquiries(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    result = db.table("enquiries").select(
        "id,property_id,status,created_at,first_approved_reply_at"
    ).order(
        "created_at", desc=True
    ).limit(100).execute()

    return {"records": result.data}


@router.get("/verification")
def admin_verification(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    result = db.table("verification_requests").select(
        "id,property_id,field_name,status,requested_at"
    ).order(
        "requested_at", desc=True
    ).limit(100).execute()

    return {"records": result.data}


@router.get("/reports")
def admin_reports(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    result = db.table("reports").select(
        "id,property_id,reason,status,created_at"
    ).order(
        "created_at", desc=True
    ).limit(100).execute()

    return {"records": result.data}


@router.get("/ai-activity")
def admin_ai_activity(user=Depends(require_admin)):

    db = get_supabase(user["access_token"])

    result = db.table("ai_activity_logs").select(
        "id,action,model_name,status,response_time_ms,is_simulated,created_at"
    ).order(
        "created_at", desc=True
    ).limit(100).execute()

    return {"records": result.data}
