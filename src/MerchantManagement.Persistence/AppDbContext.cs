using MerchantManagement.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace MerchantManagement.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Merchant> Merchants => Set<Merchant>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Merchant>().HasQueryFilter(m => !m.IsDeleted);

        modelBuilder.Entity<Merchant>()
            .HasIndex(m => m.Email)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Merchant>()
            .HasIndex(m => m.Category);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        SetCreatedAt();
        return base.SaveChangesAsync(cancellationToken);
    }

    private void SetCreatedAt()
    {
        var entries = ChangeTracker.Entries<Merchant>()
            .Where(e => e.State == EntityState.Added && e.Entity.CreatedAt == default);

        foreach (var entry in entries)
        {
            entry.Entity.CreatedAt = DateTime.UtcNow;
        }
    }
}
