// Set test environment variables
process.env.JWT_SECRET = 'jdfnjdnfkjdnkjfbdju343243ijhoidshfej432hr3$434-secret'
process.env.JWT_ACCESS_EXPIRATION = '15m'
process.env.JWT_REFRESH_EXPIRATION = '7d'
process.env.BCRYPT_ROUNDS = '10'
process.env.NODE_ENV = 'test'