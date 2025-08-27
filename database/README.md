# TableReserveDZ Database Setup

This directory contains the database configuration and initialization scripts for the TableReserveDZ restaurant reservation system.

## 📁 Files Overview

- `init.sql` - Main database schema initialization script
- `seed.sql` - Sample data for development and testing
- `README.md` - This documentation file

## 🗄️ Database Schema

The database is designed for PostgreSQL and includes the following main tables:

### Core Tables
- **users** - User accounts (customers, restaurant owners, admins)
- **restaurants** - Restaurant information and details
- **operating_hours** - Restaurant operating schedules
- **menu_categories** - Menu category organization
- **menu_items** - Individual menu items with pricing
- **tables** - Physical tables in restaurants
- **reservations** - Table reservations
- **orders** - Food orders
- **order_items** - Individual items in orders
- **reviews** - Customer reviews and ratings
- **review_images** - Images attached to reviews
- **notifications** - User notifications

## 🚀 Quick Start

### Option 1: Using Docker Compose (Recommended)

1. **Start the database:**
   ```bash
   docker-compose up db
   ```

2. **The database will be automatically initialized** with the schema from `init.sql`

3. **To add sample data:**
   ```bash
   # Connect to the database
   docker exec -it <container_name> psql -U postgres -d table_reserve_dz_super
   
   # Run the seed script
   \i /docker-entrypoint-initdb.d/seed.sql
   ```

### Option 2: Manual PostgreSQL Setup

1. **Install PostgreSQL** (if not already installed)

2. **Create the database:**
   ```sql
   CREATE DATABASE table_reserve_dz_super;
   ```

3. **Run the initialization script:**
   ```bash
   psql -U postgres -d table_reserve_dz_super -f init.sql
   ```

4. **Add sample data (optional):**
   ```bash
   psql -U postgres -d table_reserve_dz_super -f seed.sql
   ```

## 🔧 Database Configuration

### Environment Variables

The backend expects these database-related environment variables:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/table_reserve_dz_super
```

### Connection Details

- **Host:** localhost (or `db` when using Docker)
- **Port:** 5432
- **Database:** table_reserve_dz_super
- **Username:** postgres
- **Password:** password

## 📊 Sample Data

The `seed.sql` file includes:

- **3 Sample Restaurants:**
  - Le Petit Paris (French cuisine)
  - Casbah Restaurant (Algerian cuisine)
  - La Piazza (Italian cuisine)

- **5 Sample Users:**
  - 1 Admin user
  - 2 Restaurant owners
  - 2 Customers

- **Complete menu structures** with categories and items
- **Operating hours** for all restaurants
- **Sample reviews** and ratings
- **Physical tables** for each restaurant

## 🔍 Key Features

### UUID Primary Keys
All tables use UUID primary keys for better security and scalability.

### Automatic Timestamps
- `created_at` - Automatically set when records are created
- `updated_at` - Automatically updated when records are modified

### Data Integrity
- Foreign key constraints ensure referential integrity
- Check constraints validate data (e.g., ratings 1-5, party size > 0)
- Unique constraints prevent duplicate data

### Performance Optimization
- Indexes on frequently queried columns
- Composite indexes for complex queries
- Proper data types for optimal storage

## 🛠️ Database Management

### Backup Database
```bash
pg_dump -U postgres -d table_reserve_dz_super > backup.sql
```

### Restore Database
```bash
psql -U postgres -d table_reserve_dz_super < backup.sql
```

### Reset Database (Development)
```bash
# Drop and recreate
dropdb -U postgres table_reserve_dz_super
createdb -U postgres table_reserve_dz_super
psql -U postgres -d table_reserve_dz_super -f init.sql
psql -U postgres -d table_reserve_dz_super -f seed.sql
```

## 🔐 Security Considerations

- All passwords in sample data are hashed using bcrypt
- UUIDs prevent enumeration attacks
- Input validation at database level
- Proper indexing for performance

## 📈 Scalability Features

- UUID primary keys for distributed systems
- Proper indexing strategy
- Normalized schema design
- JSONB support for flexible data storage
- Partitioning-ready structure

## 🐛 Troubleshooting

### Common Issues

1. **Connection refused:**
   - Ensure PostgreSQL is running
   - Check port 5432 is not blocked
   - Verify credentials in DATABASE_URL

2. **Permission denied:**
   - Ensure user has proper permissions
   - Check database ownership

3. **UUID extension error:**
   - Ensure `uuid-ossp` extension is available
   - Run: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`

### Logs
Check PostgreSQL logs for detailed error information:
```bash
# Docker
docker logs <container_name>

# Local installation
tail -f /var/log/postgresql/postgresql-*.log
```

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Sequelize Documentation](https://sequelize.org/)
- [Docker PostgreSQL Image](https://hub.docker.com/_/postgres)
