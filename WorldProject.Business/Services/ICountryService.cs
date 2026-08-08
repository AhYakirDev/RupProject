using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface ICountryService
    {
        Task<List<Country>> GetAllCountriesAsync();

        Task<Country?> GetCountryByIdAsync(int id);

        Task AddCountryAsync(Country country);

        Task DeleteCountryAsync(int id);
        Task UpdateCountryAsync(Country country);
        Task<Country?> GetCountryByNameAsync(string name);
        Task<List<Country>> SearchCountriesByNameAsync(string name);
        Task<List<Country>> GetCountriesByRegionAsync(string region);
        Task<List<Country>> SortCountriesByPopulationAsync(bool descending);
        Task<List<Country>> GetByLanguageAsync(string language);
        Task<List<Country>> GetByCurrencyAsync(string currency);
        Task<List<Country>> SortByAreaAsync(bool descending);
    }
}
