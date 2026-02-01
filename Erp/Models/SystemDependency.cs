using ErpSystem;
using Helper;
using Microsoft.Extensions.DependencyInjection;

namespace Erp.Models
{
    public class SystemDependency
    {
        public void RegisterDependencies(IServiceCollection services)
        {
            services.AddScoped<AppConfig>();
            services.AddScoped<SystemDatabase>();
            services.AddScoped<PasswordResetLogRepo>();
            services.AddScoped<RunningOffice>();
            services.AddScoped<Module>();
            services.AddScoped<SystemUser>();
            services.AddScoped<ApiUser>();
            services.AddScoped<ChangePassword>();
            services.AddScoped<ForgotPassword>();
            services.AddScoped<LoginModel>();
            services.AddScoped<LoginUser>();
            services.AddScoped<ModuleConfig>();
            services.AddScoped<ModuleUser>();
            services.AddScoped<SystemEmployee>();
            services.AddScoped<PasswordResetLog>();
            services.AddScoped<NotificationService>();
        }
    }
}
