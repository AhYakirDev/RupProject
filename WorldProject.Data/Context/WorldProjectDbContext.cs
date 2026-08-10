using Microsoft.EntityFrameworkCore;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Context
{
    public class WorldProjectDbContext : DbContext
    {
       public WorldProjectDbContext(
            DbContextOptions<WorldProjectDbContext> options)
            : base(options)
        {
        }
        public DbSet<Country> Countries { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<UserCountry> UserCountries { get; set; }
        public DbSet<Post> Posts { get; set; }
        public DbSet<UserPreference> UserPreferences { get; set; }
        public DbSet<QuizQuestion> QuizQuestions { get; set; }
        public DbSet<LoginLog> LoginLogs { get; set; }
        public DbSet<QuizAttempt> QuizAttempts { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Seed Admin User
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Username = "AhYakir",
                    Email = "admin@ahyakir.com",
                    Password = "admin123",
                    Role = "Admin",
                    IsLocked = false,
                    Points = 1000
                },
                new User
                {
                    Id = 2,
                    Username = "DemoUser",
                    Email = "demo@example.com",
                    Password = "demo123",
                    Role = "User",
                    IsLocked = false,
                    Points = 0
                }
            );
        }
    }
}