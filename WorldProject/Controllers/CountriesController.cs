using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;
using WorldProject.Models.Entities;

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CountriesController : ControllerBase
    {
        private readonly ICountryService _countryService;

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var countries = await _countryService.GetAllCountriesAsync();
            return Ok(countries);
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var country = await _countryService.GetCountryByIdAsync(id);

            if (country == null)
                return NotFound();

            return Ok(country);
        }
        [HttpPost]
        public async Task<IActionResult> Add(Country country)
        {
            await _countryService.AddCountryAsync(country);
            return Ok();
        }
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _countryService.DeleteCountryAsync(id);
            return Ok();
        }
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Country country)
        {
            if (id != country.Id)
                return BadRequest();

            var existingCountry =
                await _countryService.GetCountryByIdAsync(id);

            if (existingCountry == null)
                return NotFound();

            await _countryService.UpdateCountryAsync(country);

            return Ok(country);
        }
        private readonly IRestCountriesService _restCountriesService;

        public CountriesController(
            ICountryService countryService,
            IRestCountriesService restCountriesService)
        {
            _countryService = countryService;
            _restCountriesService = restCountriesService;
        }
        [HttpPost("import")]
        public async Task<IActionResult> ImportCountries()
        {
            var countries = await _restCountriesService.GetCountriesFromApiAsync();

            int importedCount = 0;

            foreach (var country in countries)
            {
                var existingCountry =
                    await _countryService.GetCountryByNameAsync(country.Name);

                if (existingCountry != null)
                {
                    continue;
                }

                await _countryService.AddCountryAsync(country);
                importedCount++;
            }

            return Ok($"{importedCount} countries imported");
        }
        [HttpGet("search")]
        public async Task<IActionResult> SearchByName(string name)
        {
            var countries =
                await _countryService.SearchCountriesByNameAsync(name);

            return Ok(countries);
        }
        [HttpGet("filter-by-region")]
        public async Task<IActionResult> FilterByRegion(string region)
        {
            var countries =
                await _countryService.GetCountriesByRegionAsync(region);

            return Ok(countries);
        }
        [HttpGet("sort-by-population")]
        public async Task<IActionResult> SortByPopulation(bool descending = false)
        {
            var countries =
                await _countryService.SortCountriesByPopulationAsync(descending);

            return Ok(countries);
        }
        [HttpGet("filter-by-language")]
        public async Task<IActionResult> FilterByLanguage(string language)
        {
            return Ok(await _countryService.GetByLanguageAsync(language));
        }

        [HttpGet("filter-by-currency")]
        public async Task<IActionResult> FilterByCurrency(string currency)
        {
            return Ok(await _countryService.GetByCurrencyAsync(currency));
        }

        [HttpGet("sort-by-area")]
        public async Task<IActionResult> SortByArea(bool descending = false)
        {
            return Ok(await _countryService.SortByAreaAsync(descending));
        }
    }
}