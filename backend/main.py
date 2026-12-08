from routes.ai import router as ai_router
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from postgrest.exceptions import APIError

from config.settings import settings
from config.database import get_supabase

from routes.auth import router as auth_router
from routes.properties import router as property_router
from routes.leads import router as enquiry_router


app = FastAPI(

    title=settings.APP_NAME,

    description=(
        "EstatePilot AI - AI-powered "
        "real estate marketplace backend"
    ),

    version=settings.APP_VERSION

)


# CORS configuration

app.add_middleware(

    CORSMiddleware,

    allow_origins=[
        settings.FRONTEND_URL
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"]

)


# Handle database errors

@app.exception_handler(APIError)
async def database_error_handler(request, exc):

    code = getattr(exc, "code", None)

    if code == "42501":
        status_code = 403
        message = "Database access denied"

    elif code == "23505":
        status_code = 409
        message = "Record already exists"

    elif code in [
        "23502",
        "23503",
        "23514",
        "22P02"
    ]:
        status_code = 422
        message = "Invalid database operation"

    else:
        status_code = 500
        message = "Database operation failed"

    return JSONResponse(
        status_code=status_code,
        content={"detail": message}
    )


# Register API routes

app.include_router(auth_router)

app.include_router(property_router)
app.include_router(enquiry_router)


# Homepage

@app.get("/", tags=["System"])
def home():

    return {

        "application": settings.APP_NAME,

        "version": settings.APP_VERSION,

        "status": "running",

        "description": (
            "AI-powered real estate marketplace"
        ),

        "documentation": "/docs"

    }


# Health check

@app.get("/health", tags=["System"])
def health_check():

    return {

        "status": "healthy",

        "backend": "FastAPI",

        "application": settings.APP_NAME

    }


# Database configuration check

@app.get("/database/status", tags=["System"])
def database_status():

    try:

        get_supabase()

        return {

            "provider": "Supabase",

            "database": "PostgreSQL",

            "client": "initialized",

            "authenticated_access": "test via /auth/me"

        }

    except Exception as e:

    print(
        f"Database initialization error: {type(e).__name__}",
        flush=True
    )

    print(
        f"SUPABASE_URL configured: {bool(settings.SUPABASE_URL)}",
        flush=True
    )

    print(
        f"SUPABASE_PUBLISHABLE_KEY configured: {bool(settings.SUPABASE_PUBLISHABLE_KEY)}",
        flush=True
    )

    raise HTTPException(
        status_code=503,
        detail="Database initialization failed"
    )


# AI integration status

@app.get("/ai/status", tags=["System"])
def ai_status():

    return {

        "assistant": "EstatePilot AI Broker",

        "model_provider": "Google Gemini",

        "gemini_key_configured": bool(
            settings.GEMINI_API_KEY
        ),

        "external_search_key_configured": bool(
            settings.TAVILY_API_KEY
        ),

        "maps_key_configured": bool(
            settings.GOOGLE_MAPS_API_KEY
        ),

        "ai_integration": "not implemented yet"

    }

app.include_router(ai_router)


from routes.admin import router as admin_router
app.include_router(admin_router)
