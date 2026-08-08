using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class CountryService : ICountryService
    {
        private readonly ICountryRepository _repository;
        public CountryService(ICountryRepository repository)
        {
            _repository = repository;
        }
        public async Task<List<Country>> GetAllCountriesAsync()
        {
            return await _repository.GetAllAsync();
        }
        public async Task<Country?> GetCountryByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }
        public async Task AddCountryAsync(Country country)
        {
            await _repository.AddAsync(country);
        }
        public async Task DeleteCountryAsync(int id)
        {
            await _repository.DeleteAsync(id);
        }
        public async Task UpdateCountryAsync(Country country)
        {
            await _repository.UpdateCountryAsync(country);
        }
        public async Task<Country?> GetCountryByNameAsync(string name)
        {
            return await _repository.GetByNameAsync(name);
        }
        public async Task<List<Country>> SearchCountriesByNameAsync(string name)
        {
            return await _repository.SearchByNameAsync(name);
        }
        public async Task<List<Country>> GetCountriesByRegionAsync(string region)
        {
            return await _repository.GetByRegionAsync(region);
        }
        public async Task<List<Country>> SortCountriesByPopulationAsync(bool descending)
        {
            return await _repository.SortByPopulationAsync(descending);
        }
        public Task<List<Country>> GetByLanguageAsync(string language)
        {
            return _repository.GetByLanguageAsync(language);
        }
        public Task<List<Country>> GetByCurrencyAsync(string currency)
        {
            return _repository.GetByCurrencyAsync(currency);
        }
        public Task<List<Country>> SortByAreaAsync(bool descending)
        {
            return _repository.SortByAreaAsync(descending);
        }
    }
}