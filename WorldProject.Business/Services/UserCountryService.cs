using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class UserCountryService : IUserCountryService
    {
        private readonly IUserCountryRepository _repository;

        public UserCountryService(IUserCountryRepository repository)
        {
            _repository = repository;
        }

        public Task<List<UserCountry>> GetUserCountriesAsync(int userId)
        {
            return _repository.GetByUserIdAsync(userId);
        }

        public async Task<bool> AddAsync(
            int userId,
            int countryId,
            string status)
        {
            var existing =
                await _repository.GetAsync(userId, countryId);

            if (existing != null)
                return false;

            await _repository.AddAsync(new UserCountry
            {
                UserId = userId,
                CountryId = countryId,
                Status = status
            });

            return true;
        }

        public async Task<bool> DeleteAsync(int userId, int countryId)
        {
            var item =
                await _repository.GetAsync(userId, countryId);

            if (item == null)
                return false;

            await _repository.DeleteAsync(item);
            return true;
        }
        public async Task<bool> ChangeStatusAsync(int userId,int countryId,string status)
        {
            var item = await _repository.GetAsync(userId, countryId);

            if (item == null)
                return false;

            item.Status = status;
            await _repository.UpdateAsync(item);

            return true;
        }
    }
}