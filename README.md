The default connection string in `src/MerchantManagement.Api/appsettings.json` targets LocalDB:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=MerchantManagementDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

### Migrations

```bash
dotnet ef database update --project src/MerchantManagement.Persistence --startup-project src/MerchantManagement.Api
```

### Run the API

```bash
dotnet run --project src/MerchantManagement.Api
```

The API will be available at `http://localhost:5074`. Swagger UI at `http://localhost:5074/swagger`


## Frontend Setup

### Install Dependencies

```bash
cd client
npm install
```

### Run the Angular App

```bash
cd client
ng serve
```

The app will be available at `http://localhost:4200`. API calls proxied to `http://localhost:5074` (set in `proxy.conf.json`).

### Regenerate NSwag

When the API changes, regenerate client (backend has to run):

```bash
cd client
npm run generate-api
```


## Design Decisions

- **NSwag** used for client generation
- **No AutoMapper** - just one mapping really
- **Soft delete** implemented `IsDeleted` flag
- **CreatedAt** is set in `AppDbContext.SaveChangesAsync()`
- **Bogus/Faker** used for generating fake data to test pagination

