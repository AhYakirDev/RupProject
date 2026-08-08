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
    public class CountryRepository : ICountryRepository
    {
        private readonly WorldProjectDbContext _context;

        public CountryRepository(WorldProjectDbContext context)
        {
            _context = context;
        }
        public async Task<List<Country>> GetAllAsync()
        {
            return await _context.Countries.ToListAsync();
        }
        public async Task<Country?> GetByIdAsync(int id)
        {
            return await _context.Countries.FindAsync(id);
        }
        public async Task AddAsync(Country country)
        {
            await _context.Countries.AddAsync(country);
            await _context.SaveChangesAsync();
        }
        public async Task DeleteAsync(int id)
        {
            var country = await _context.Countries.FindAsync(id);

            if (country != null)
            {
                _context.Countries.Remove(country);
                await _context.SaveChangesAsync();
            }
        }
        public async Task UpdateCountryAsync(Country country)
        {
            _context.Countries.Update(country);
            await _context.SaveChangesAsync();
        }
        public async Task<Country?> GetByNameAsync(string name)
        {
            return await _context.Countries
                .FirstOrDefaultAsync(c => c.Name == name);
        }
        public async Task<List<Country>> SearchByNameAsync(string name)
        {
            return await _context.Countries
                .Where(c => c.Name.Contains(name))
                .ToListAsync();
        }
        public async Task<List<Country>> GetByRegionAsync(string region)
        {
            return await _context.Countries
                .Where(c => c.Region == region)
                .ToListAsync();
        }
        public async Task<List<Country>> SortByPopulationAsync(bool descending)
        {
            return descending
                ? await _context.Countries.OrderByDescending(c => c.Population).ToListAsync()
                : await _context.Countries.OrderBy(c => c.Population).ToListAsync();
        }
        public async Task<List<Country>> GetByLanguageAsync(string language)
        {
            return await _context.Countries
                .Where(c => c.Language.Contains(language))
                .ToListAsync();
        }

        public async Task<List<Country>> GetByCurrencyAsync(string currency)
        {
            return await _context.Countries
                .Where(c => c.Currency.Contains(currency))
                .ToListAsync();
        }

        public async Task<List<Country>> SortByAreaAsync(bool descending)
        {
            return descending
                ? await _context.Countries
                    .OrderByDescending(c => c.Area)
                    .ToListAsync()
                : await _context.Countries
                    .OrderBy(c => c.Area)
                    .ToListAsync();
        }
    }
}