using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WorldProject.Models.Dtos
{
    public class RestCountryDto
    {
        public string Name { get; set; }

        public string Capital { get; set; }

        public string Region { get; set; }

        public long Population { get; set; }

        public List<CurrencyDto>? Currencies { get; set; }

        public List<LanguageDto>? Languages { get; set; }

        public double Area { get; set; }
    }

    public class CurrencyDto
    {
        public string Code { get; set; }

        public string Name { get; set; }
    }

    public class LanguageDto
    {
        public string Name { get; set; }
    }
}
