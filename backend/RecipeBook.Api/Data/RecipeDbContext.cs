using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RecipeBook.Api.Models;

namespace RecipeBook.Api.Data;

public class RecipeDbContext : DbContext
{
    public RecipeDbContext(DbContextOptions<RecipeDbContext> options) : base(options) { }

    public DbSet<Product> Products => Set<Product>();
    public DbSet<Dish> Dishes => Set<Dish>();
    public DbSet<DishProduct> DishProducts => Set<DishProduct>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>(e =>
        {
            e.Property(p => p.Name).HasMaxLength(500);
            e.HasIndex(p => p.Name);
        });

        modelBuilder.Entity<Dish>(e =>
        {
            e.Property(d => d.Name).HasMaxLength(500);
            e.HasIndex(d => d.Name);
        });

        modelBuilder.Entity<DishProduct>(e =>
        {
            e.HasOne(dp => dp.Dish)
                .WithMany(d => d.Ingredients)
                .HasForeignKey(dp => dp.DishId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(dp => dp.Product)
                .WithMany(p => p.DishUsages)
                .HasForeignKey(dp => dp.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasIndex(dp => new { dp.DishId, dp.ProductId }).IsUnique();
        });
    }
}
