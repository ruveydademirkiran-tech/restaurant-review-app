from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.database import Base, get_db
from app.main import app


def make_test_client(tmp_path):
    database_url = f"sqlite:///{tmp_path}/test_restaurant_review.db"
    engine = create_engine(database_url, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def auth_headers(client):
    user_data = {
        "username": "favoriteuser",
        "email": "favoriteuser@example.com",
        "password": "secret123",
    }
    client.post("/auth/register", json=user_data)
    response = client.post(
        "/auth/login",
        data={"username": user_data["username"], "password": user_data["password"]},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def create_restaurant(client, headers):
    response = client.post(
        "/restaurants",
        json={
            "name": "Favori Test Restoran",
            "description": "Test icin olusturuldu",
            "city": "Istanbul",
            "address": "Test adres",
            "cuisine_type": "Test",
            "phone": "5550000000",
            "website": "https://example.com",
            "price_level": 3,
        },
        headers=headers,
    )
    return response.json()


def test_favorite_requires_login(tmp_path):
    client = make_test_client(tmp_path)

    response = client.get("/me/favorites")

    assert response.status_code == 401


def test_user_can_add_list_and_remove_favorite(tmp_path):
    client = make_test_client(tmp_path)
    headers = auth_headers(client)
    restaurant = create_restaurant(client, headers)

    add_response = client.post(f"/restaurants/{restaurant['id']}/favorite", headers=headers)
    list_response = client.get("/me/favorites", headers=headers)
    delete_response = client.delete(
        f"/restaurants/{restaurant['id']}/favorite",
        headers=headers,
    )
    list_after_delete_response = client.get("/me/favorites", headers=headers)

    assert add_response.status_code == 201
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1
    assert list_response.json()[0]["id"] == restaurant["id"]
    assert delete_response.status_code == 204
    assert list_after_delete_response.json() == []


def test_user_cannot_duplicate_same_favorite(tmp_path):
    client = make_test_client(tmp_path)
    headers = auth_headers(client)
    restaurant = create_restaurant(client, headers)

    first_response = client.post(f"/restaurants/{restaurant['id']}/favorite", headers=headers)
    second_response = client.post(f"/restaurants/{restaurant['id']}/favorite", headers=headers)
    list_response = client.get("/me/favorites", headers=headers)

    assert first_response.status_code == 201
    assert second_response.status_code == 201
    assert len(list_response.json()) == 1


def test_non_admin_cannot_access_admin_reviews(tmp_path):
    client = make_test_client(tmp_path)
    headers = auth_headers(client)

    response = client.get("/admin/reviews", headers=headers)

    assert response.status_code == 403


def test_upload_rejects_invalid_file_type(tmp_path):
    client = make_test_client(tmp_path)
    headers = auth_headers(client)
    restaurant = create_restaurant(client, headers)

    response = client.post(
        f"/restaurants/{restaurant['id']}/image",
        headers=headers,
        files={"image": ("notes.txt", b"not an image", "text/plain")},
    )

    assert response.status_code == 400


def test_upload_rejects_large_file(tmp_path):
    client = make_test_client(tmp_path)
    headers = auth_headers(client)
    restaurant = create_restaurant(client, headers)
    large_image = b"x" * ((2 * 1024 * 1024) + 1)

    response = client.post(
        f"/restaurants/{restaurant['id']}/image",
        headers=headers,
        files={"image": ("large.jpg", large_image, "image/jpeg")},
    )

    assert response.status_code == 413
