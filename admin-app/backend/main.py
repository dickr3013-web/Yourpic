from app.main import app

@app.get("/test-entry")
def test_entry():
    return {"status": "ok", "message": "Root main.py is the entry point"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
