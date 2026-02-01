using Hrm;
using Microsoft.Extensions.DependencyInjection;

namespace Erp.Models
{
    public class HrDependency
    {
        public void RegisterDependencies(IServiceCollection services)
        {
            services.AddScoped<HrmDatabase>();
            services.AddScoped<HrmRepo>();
            services.AddScoped<HrmReportRepo>();
            services.AddScoped<HrmSettingRepo>();
            services.AddScoped<DeviceImportRepo>();
        }
    }
}
