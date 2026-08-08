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
    }
}