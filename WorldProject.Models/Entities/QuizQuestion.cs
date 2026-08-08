using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WorldProject.Models.Entities
{
    public class QuizQuestion
    {
        public int Id { get; set; }

        public string QuizType { get; set; }

        public string QuestionText { get; set; }

        public string CorrectAnswer { get; set; }

        public string Option1 { get; set; }

        public string Option2 { get; set; }

        public string Option3 { get; set; }

        public int Points { get; set; } = 10;

        public int TimeLimitSeconds { get; set; } = 15;
    }
}