using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IRestCountriesService
    {
        Task<List<Country>> GetCountriesFromApiAsync();
    }
}
