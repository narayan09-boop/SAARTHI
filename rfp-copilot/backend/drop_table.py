from database import engine, Base
import models

# Drop the user_settings table so it gets recreated with the new schema
models.UserSettings.__table__.drop(engine)
print("Successfully dropped user_settings table.")
