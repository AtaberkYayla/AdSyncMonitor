using Microsoft.EntityFrameworkCore;
using StajAdSyncMonitor.Data.Models;

namespace StajAdSyncMonitor.Data;

public class AdSyncDbContext : DbContext
{
    public AdSyncDbContext(DbContextOptions<AdSyncDbContext> options)
        : base(options)
    {
    }

    public DbSet<ADUser> ADUsers => Set<ADUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AdSyncDbContext).Assembly);
    }
}