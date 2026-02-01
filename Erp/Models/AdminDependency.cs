using Admin.Models;
using Microsoft.Extensions.DependencyInjection;

namespace Erp.Models
{
    public class AdminDependency
    {
        public void RegisterDependencies(IServiceCollection services)
        {
            services.AddScoped<AdminDatabase>();
            services.AddScoped<AdminUtility>();
            services.AddScoped<ModuleAdminList>();
        }
    }
}
