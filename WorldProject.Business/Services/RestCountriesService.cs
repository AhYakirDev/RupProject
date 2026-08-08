using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Text.Json;
using WorldProject.Models.Dtos;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class RestCountriesService : IRestCountriesService
    {
        private readonly HttpClient _httpClient;

        public RestCountriesService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<List<Country>> GetCountriesFromApiAsync()
        {
            var response = await _httpClient.GetStringAsync(
            "https://countries.dev/countries");

            var countriesDto = JsonSerializer.Deserialize<List<RestCountryDto>>(
    response,
    new JsonSerializerOptions
    {
        PropertyNameCaseInsensitive = true
    });

            return countriesDto.Select(c => new Country
            {
                Name = c.Name ?? "Unknown",
                Capital = c.Capital ?? "Unknown",
                Region = c.Region ?? "Unknown",
                Population = c.Population,
                Language = c.Languages?.FirstOrDefault()?.Name ?? "Unknown",
                Currency = c.Currencies?.FirstOrDefault()?.Code ?? "Unknown",
                Area = c.Area
            }).ToList();
        }
    }
}