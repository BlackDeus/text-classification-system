import os

from locust import HttpUser, task, between


class SystemUser(HttpUser):
    wait_time = between(1, 3)

    def on_start(self):
        response = self.client.post(
            "/api/v1/auth/login",
            json={
                "email": os.environ["LOAD_TEST_EMAIL"],
                "password": os.environ["LOAD_TEST_PASSWORD"],
            },
            name="/api/v1/auth/login",
        )

        response.raise_for_status()

        token = response.json()["access_token"]

        self.client.headers.update({
            "Authorization": f"Bearer {token}"
        })

    @task(5)
    def get_tickets(self):
        self.client.get(
            "/api/v1/tickets?page=1&page_size=20",
            name="/api/v1/tickets",
        )

    @task(3)
    def get_statistics(self):
        self.client.get(
            "/api/v1/statistics"
        )

    @task(2)
    def search_tickets(self):
        self.client.get(
            "/api/v1/tickets",
            params={"search": "акаунт"},
            name="/api/v1/tickets [search]",
        )

    @task(1)
    def get_categories(self):
        self.client.get(
            "/api/v1/categories"
        )

    @task(1)
    def get_profile(self):
        self.client.get(
            "/api/v1/auth/me"
        )

    @task(1)
    def health_check(self):
        self.client.get(
            "/api/v1/health"
        )