using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WorldProject.Models.Entities
{
    public class QuizAttempt
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string QuizType { get; set; }
        public DateTime StartedAt { get; set; } = DateTime.Now;
        public bool IsCompleted { get; set; } = false;
    }
}