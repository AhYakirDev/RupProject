using Microsoft.EntityFrameworkCore;
using WorldProject.Business.Services;
using WorldProject.Data.Context;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;
using BCrypt.Net;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<WorldProjectDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddScoped<ICountryRepository, CountryRepository>();
builder.Services.AddScoped<ICountryService, CountryService>();
builder.Services.AddHttpClient<IRestCountriesService, RestCountriesService>();

builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IUserService, UserService>();

builder.Services.AddScoped<IUserCountryRepository, UserCountryRepository>();
builder.Services.AddScoped<IUserCountryService, UserCountryService>();

builder.Services.AddScoped<IPostRepository, PostRepository>();
builder.Services.AddScoped<IPostService, PostService>();

builder.Services.AddScoped<IUserPreferenceRepository, UserPreferenceRepository>();
builder.Services.AddScoped<IUserPreferenceService, UserPreferenceService>();

builder.Services.AddScoped<IQuizRepository, QuizRepository>();
builder.Services.AddScoped<IQuizService, QuizService>();

builder.Services.AddScoped<IQuizAttemptRepository, QuizAttemptRepository>();
builder.Services.AddScoped<IQuizAttemptService, QuizAttemptService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<WorldProjectDbContext>();
    db.Database.EnsureCreated();

    if (!db.Users.Any())
    {
        db.Users.AddRange(
            new User { Username = "AhYakir", Email = "admin@ahyakir.com", Password = BCrypt.Net.BCrypt.HashPassword("admin123"), Role = "Admin", IsLocked = false, Points = 1000 },
            new User { Username = "DemoUser", Email = "demo@example.com", Password = BCrypt.Net.BCrypt.HashPassword("demo123"), Role = "User", IsLocked = false, Points = 0 }
        );
        db.SaveChanges();
        Console.WriteLine("Seeded admin and demo users");
    }

    if (!db.Countries.Any())
    {
        try
        {
            var restCountriesService = scope.ServiceProvider.GetRequiredService<IRestCountriesService>();
            var countries = await restCountriesService.GetCountriesFromApiAsync();

            var coordinates = new Dictionary<string, (float, float)>
            {
                {"United States", (37.0902f, -95.7129f)},
                {"Canada", (56.1304f, -106.3468f)},
                {"Mexico", (23.6345f, -102.5528f)},
                {"Brazil", (-14.2350f, -51.9253f)},
                {"Argentina", (-38.4161f, -63.6167f)},
                {"United Kingdom", (55.3781f, -3.4360f)},
                {"France", (46.2276f, 2.2137f)},
                {"Germany", (51.1657f, 10.4515f)},
                {"Italy", (41.8719f, 12.5674f)},
                {"Spain", (40.4637f, -3.7492f)},
                {"Russia", (61.5240f, 105.3188f)},
                {"China", (35.8617f, 104.1954f)},
                {"India", (20.5937f, 78.9629f)},
                {"Japan", (36.2048f, 138.2529f)},
                {"Australia", (-25.2744f, 133.7751f)},
                {"South Africa", (-30.5595f, 22.9375f)},
                {"Egypt", (26.8206f, 30.8025f)},
                {"Thailand", (15.8700f, 100.9925f)},
                {"Vietnam", (14.0583f, 108.2772f)},
                {"Indonesia", (-0.7893f, 113.9213f)},
                {"Netherlands", (52.1326f, 5.2913f)},
                {"Switzerland", (46.8182f, 8.2275f)},
                {"Austria", (47.5162f, 14.5501f)},
                {"Greece", (39.0742f, 21.8243f)},
                {"Portugal", (39.3999f, -8.2245f)},
                {"Ireland", (53.4129f, -8.2439f)},
                {"Poland", (51.9194f, 19.1451f)},
                {"Turkey", (38.9637f, 35.2433f)},
                {"Saudi Arabia", (23.8859f, 45.0792f)},
                {"United Arab Emirates", (23.4241f, 53.8478f)},
                {"Israel", (31.0461f, 34.8516f)},
                {"South Korea", (35.9078f, 127.7669f)},
                {"Singapore", (1.3521f, 103.8198f)},
                {"Malaysia", (4.2105f, 101.6964f)},
                {"Philippines", (12.8797f, 121.7740f)},
                {"Pakistan", (30.3753f, 69.3451f)},
                {"Bangladesh", (23.6850f, 90.3563f)},
                {"Sri Lanka", (7.8731f, 80.7718f)},
                {"Kenya", (-0.0236f, 37.9062f)},
                {"Nigeria", (9.0820f, 8.6753f)},
                {"Ethiopia", (9.1450f, 40.4897f)},
                {"Morocco", (31.7917f, -7.0926f)},
                {"Chile", (-35.6751f, -71.5430f)},
                {"Colombia", (4.5709f, -74.2973f)},
                {"Peru", (-9.1900f, -75.0152f)},
                {"Venezuela", (6.4238f, -66.5897f)},
                {"New Zealand", (-40.9006f, 174.8860f)},
                {"Norway", (60.4720f, 8.4689f)},
                {"Sweden", (60.1282f, 18.6435f)},
                {"Finland", (61.9241f, 25.7482f)}
            };

            if (countries.Any())
            {
                foreach (var country in countries)
                {
                    if (coordinates.TryGetValue(country.Name, out var coords))
                    {
                        country.Latitude = coords.Item1;
                        country.Longitude = coords.Item2;
                    }
                    else
                    {
                        country.Latitude = 0;
                        country.Longitude = 0;
                    }

                    db.Countries.Add(country);
                }
                await db.SaveChangesAsync();
                Console.WriteLine($"Seeded {countries.Count} countries to database");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error seeding countries: {ex.Message}");
        }
    }

    if (!db.QuizQuestions.Any())
    {
        var quizQuestions = new List<QuizQuestion>
        {
            new QuizQuestion { QuizType = "Capitals", QuestionText = "מה בירת צרפת?", CorrectAnswer = "פריז", Option1 = "ליון", Option2 = "מרסיליה", Option3 = "ניס" },
            new QuizQuestion { QuizType = "Capitals", QuestionText = "מה בירת יפן?", CorrectAnswer = "טוקיו", Option1 = "קיוטו", Option2 = "אוסקה", Option3 = "היוגו" },
            new QuizQuestion { QuizType = "Capitals", QuestionText = "מה בירת ברזיל?", CorrectAnswer = "ברזיליה", Option1 = "ריו דה ז'נרו", Option2 = "סן פאולו", Option3 = "סלוואדור" },
            new QuizQuestion { QuizType = "Capitals", QuestionText = "מה בירת אוסטרליה?", CorrectAnswer = "קנברה", Option1 = "סידני", Option2 = "מלבורן", Option3 = "בריסביין" },
            new QuizQuestion { QuizType = "Capitals", QuestionText = "מה בירת תאילנד?", CorrectAnswer = "בנקוק", Option1 = "צ'יאנג מאי", Option2 = "פוקט", Option3 = "หัวหิน" },
            new QuizQuestion { QuizType = "Geography", QuestionText = "איזה יבשת היא הגדולה ביותר?", CorrectAnswer = "אסיה", Option1 = "אפריקה", Option2 = "אירופה", Option3 = "צפון אמריקה" },
            new QuizQuestion { QuizType = "Geography", QuestionText = "איזו מדינה היא גדולה ביותר בעולם?", CorrectAnswer = "רוסיה", Option1 = "קנדה", Option2 = "סין", Option3 = "ארה״ב" },
            new QuizQuestion { QuizType = "Geography", QuestionText = "איזה אוקיינוס הוא הגדול ביותר?", CorrectAnswer = "שקט", Option1 = "אוקיינוס אטלנטי", Option2 = "הודי", Option3 = "קטוב" },
            new QuizQuestion { QuizType = "Geography", QuestionText = "איזה נהר הוא הארוך ביותר בעולם?", CorrectAnswer = "נילוס", Option1 = "אמזונס", Option2 = "יאנגצה", Option3 = "מיסיסיפי" },
            new QuizQuestion { QuizType = "Geography", QuestionText = "איזו מדינה נמצאת בשתי יבשות?", CorrectAnswer = "טורקיה", Option1 = "מצרים", Option2 = "רוסיה", Option3 = "פנמה" },
            new QuizQuestion { QuizType = "Flags", QuestionText = "אם הדגל הוא אדום, לבן וכחול, איזו מדינה זה?", CorrectAnswer = "צרפת", Option1 = "הולנד", Option2 = "רוסיה", Option3 = "אמריקה" },
            new QuizQuestion { QuizType = "Flags", QuestionText = "אם הדגל אדום עם דרקון צהוב, איזו מדינה זה?", CorrectAnswer = "סין", Option1 = "וייטנם", Option2 = "מונגוליה", Option3 = "לאוס" },
            new QuizQuestion { QuizType = "Flags", QuestionText = "אם הדגל הוא כחול, לבן וכתום, איזו מדינה זה?", CorrectAnswer = "הודו", Option1 = "הולנד", Option2 = "סרביה", Option3 = "בלגיה" },
            new QuizQuestion { QuizType = "Flags", QuestionText = "אם הדגל הוא אדום עם כוכב לבן, איזו מדינה זה?", CorrectAnswer = "וייטנם", Option1 = "מרוקו", Option2 = "טוניסיה", Option3 = "טורקיה" },
            new QuizQuestion { QuizType = "Flags", QuestionText = "אם הדגל הוא ירוק, לבן וכתום, איזו מדינה זה?", CorrectAnswer = "הודו", Option1 = "ספרד", Option2 = "הרי מקו", Option3 = "אייר לנד" },
            new QuizQuestion { QuizType = "Facts", QuestionText = "כמה מדינות יש בעולם?", CorrectAnswer = "193", Option1 = "185", Option2 = "207", Option3 = "215" },
            new QuizQuestion { QuizType = "Facts", QuestionText = "איזו מדינה היא הנמוכה ביותר בגובה?", CorrectAnswer = "ירדן", Option1 = "ישראל", Option2 = "הולנד", Option3 = "דנמרק" },
            new QuizQuestion { QuizType = "Facts", QuestionText = "איזו מדינה היא הגבוהה ביותר בממוצע?", CorrectAnswer = "תיבט", Option1 = "שווייץ", Option2 = "שטיגרלנד", Option3 = "קירגיזסתן" },
            new QuizQuestion { QuizType = "Facts", QuestionText = "איזו מדינה היא הצפופה ביותר באוכלוסיה?", CorrectAnswer = "מונקו", Option1 = "סינגפור", Option2 = "בנגלדש", Option3 = "הונג קונג" },
            new QuizQuestion { QuizType = "Facts", QuestionText = "איזו מדינה יש הכי הרבה אי?", CorrectAnswer = "אינדונזיה", Option1 = "ים נורווג", Option2 = "פיליפינים", Option3 = "שוודיה" }
        };

        db.QuizQuestions.AddRange(quizQuestions);
        db.SaveChanges();
        Console.WriteLine($"Seeded {quizQuestions.Count} quiz questions");
    }
}

app.UseCors("FrontendPolicy");
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.Run();