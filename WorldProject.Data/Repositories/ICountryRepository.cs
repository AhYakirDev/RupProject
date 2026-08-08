using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public interface ICountryRepository
    {
        Task<List<Country>> GetAllAsync();
        Task<Country?> GetByIdAsync(int id);
        Task AddAsync(Country country);
        Task DeleteAsync(int id);
        Task UpdateCountryAsync(Country country);
        Task<Country?> GetByNameAsync(string name);
        Task<List<Country>> SearchByNameAsync(string name);
        Task<List<Country>> GetByRegionAsync(string region);
        Task<List<Country>> SortByPopulationAsync(bool descending);
        Task<List<Country>> GetByLanguageAsync(string language);
        Task<List<Country>> GetByCurrencyAsync(string currency);
        Task<List<Country>> SortByAreaAsync(bool descending);

    }
}