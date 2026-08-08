using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using WorldProject.Data.Context;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public class PostRepository : IPostRepository
    {
        private readonly WorldProjectDbContext _context;

        public PostRepository(WorldProjectDbContext context)
        {
            _context = context;
        }

        public async Task<List<Post>> GetAllAsync()
        {
            return await _context.Posts
                .Include(p => p.User)
                .Include(p => p.Country)
                .ToListAsync();
        }

        public async Task<List<Post>> GetByCountryIdAsync(int countryId)
        {
            return await _context.Posts
                .Where(p => p.CountryId == countryId)
                .ToListAsync();
        }

        public async Task<Post?> GetByIdAsync(int id)
        {
            return await _context.Posts.FindAsync(id);
        }

        public async Task AddAsync(Post post)
        {
            await _context.Posts.AddAsync(post);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Post post)
        {
            _context.Posts.Update(post);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Post post)
        {
            _context.Posts.Remove(post);
            await _context.SaveChangesAsync();
        }
    }
}