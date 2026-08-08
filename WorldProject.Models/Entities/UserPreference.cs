using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WorldProject.Models.Entities
{
    public class UserPreference
    {
        public int Id { get; set; }

        public int UserId { get; set; }

        public string Continent { get; set; }

        public string Language { get; set; }

        public string LanguageLevel { get; set; }

        public User User { get; set; }
    }
}