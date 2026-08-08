using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WorldProject.Models.Entities
{
    public class UserCountry
    {
        public int Id { get; set; }

        public int UserId { get; set; }

        public int CountryId { get; set; }

        public string Status { get; set; }

        public User User { get; set; }

        public Country Country { get; set; }
    }
}
