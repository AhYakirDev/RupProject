using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IUserCountryService
    {
        Task<List<UserCountry>> GetUserCountriesAsync(int userId);
        Task<bool> AddAsync(int userId, int countryId, string status);
        Task<bool> DeleteAsync(int userId, int countryId);
        Task<bool> ChangeStatusAsync(int userId, int countryId, string status);
    }
}