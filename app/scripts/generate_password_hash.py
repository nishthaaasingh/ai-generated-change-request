"""
One-off helper: generates the ADMIN_PASSWORD_SALT / ADMIN_PASSWORD_HASH
values to paste into .env. Run it, choose a password, copy the two
printed lines into .env, then delete/ignore this output — the plain
password is never stored anywhere.

Usage:
    python scripts/generate_password_hash.py
"""
import getpass
import hashlib
import secrets


def main():
    password = getpass.getpass("New admin password: ")
    confirm = getpass.getpass("Confirm password: ")

    if password != confirm:
        print("Passwords didn't match — try again.")
        return

    if len(password) < 8:
        print("Use at least 8 characters.")
        return

    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), bytes.fromhex(salt), 100_000
    ).hex()

    print("\nAdd these lines to your .env file:\n")
    print(f"ADMIN_USERNAME=admin")
    print(f"ADMIN_PASSWORD_SALT={salt}")
    print(f"ADMIN_PASSWORD_HASH={digest}")
    print(f"SECRET_KEY={secrets.token_hex(32)}")


if __name__ == "__main__":
    main()