
from security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
)

password = "AstraTestPassword_123!"

# Test password hashing
hashed = hash_password(password)

assert hashed != password
assert verify_password(password, hashed)
assert not verify_password("WrongPassword", hashed)

# Test JWT creation and verification
token = create_access_token(
    user_id=1,
    customer_id=1,
)

decoded = decode_access_token(token)

assert decoded["sub"] == "1"
assert decoded["customer_id"] == 1

print("PASSWORD HASHING: SUCCESS")
print("PASSWORD VERIFICATION: SUCCESS")
print("JWT TOKEN CREATION: SUCCESS")
print("JWT TOKEN VERIFICATION: SUCCESS")
