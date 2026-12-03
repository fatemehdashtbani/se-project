from abc import ABC, abstractmethod

class EmailSender(ABC):
    @abstractmethod
    async def send_email(self, to: str, subject: str, body: str) -> None:
        pass

class SmtpEmailSender(EmailSender):
    async def send_email(self, to: str, subject: str, body: str) -> None:
        # Mock implementation for development
        print(f"\n[MOCK EMAIL] To: {to}\nSubject: {subject}\nBody: {body}\n")
