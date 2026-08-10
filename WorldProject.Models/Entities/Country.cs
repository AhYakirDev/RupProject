using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WorldProject.Models.Entities
{
    public class Country
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public string Capital { get; set; }

        public string Region { get; set; }

        public long Population { get; set; }
        public string Language { get; set; }
        public string Currency { get; set; }
        public double Area { get; set; }
        public float Latitude { get; set; }
        public float Longitude { get; set; }
    }
}