using Erp.Areas.Hrm;
using Erp.Areas.Hrm.Controllers;
using Erp.Filters;
using Erp.Hubs;
using Erp.Models;
using Erp.Scheduler;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Migration;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.NewtonsoftJson;
using Microsoft.AspNetCore.Mvc.Razor;
using Microsoft.AspNetCore.Server.Kestrel.Core;
using Microsoft.CodeAnalysis.Options;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Security.Claims;
using System.Threading.Tasks;
using ErpSystem;

namespace Erp
{
    public class Startup
    {
        public Startup(IConfiguration configuration)
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        public void ConfigureServices(IServiceCollection services)
        {
            services.AddLogging();

            if (Configuration["UseMultiTenancy"]?.ToLower() != "true")
            {
                //Migration
                HrmDatabase db = new HrmDatabase(Configuration["AppSettings:HrDbConnection"]);
                {
                    string migrationScripts = QueryBuilder.GetCommandText["Hrm.Migration", "Scripts"];
                    var result = db.ExecuteNonQuery(System.Data.CommandType.Text, migrationScripts);

                    string spfmigrationScripts = QueryBuilder.GetCommandText["Hrm.Migration", "StoreProcedureAndFunctions"];
                    var spfresult = db.ExecuteNonQuery(System.Data.CommandType.Text, spfmigrationScripts);
                }
            }

            services.Configure<FormOptions>(options =>
            {
                options.ValueCountLimit = int.MaxValue;
                options.MultipartBodyLengthLimit = 104857600;
            });

            services.AddAuthorization(opt =>
            {
                opt.AddPolicy("admin-user", policy => policy.RequireAssertion(context =>
                   context.User.HasClaim(c => c.Type == "UserModule" && c.Value == EModule.Admin.ToString().ToLower())));

                opt.AddPolicy("hrm-user", policy => policy.RequireAssertion(context =>
                    context.User.HasClaim(c => c.Type == "UserModule" && c.Value == EModule.HRM.ToString().ToLower())));

                //opt.AddPolicy("hospital-user", policy => policy.RequireAssertion(context =>
                //    context.User.HasClaim(c => c.Type == "UserModule" && c.Value == EModule.Hospital.ToString().ToLower())));

                //opt.AddPolicy("pathology-user", policy => policy.RequireAssertion(context =>
                //    context.User.HasClaim(c => c.Type == "UserModule" && c.Value == EModule.Pathology.ToString().ToLower())));

                //opt.AddPolicy("pharmacy-user", policy => policy.RequireAssertion(context =>
                //    context.User.HasClaim(c => c.Type == "UserModule" && c.Value == EModule.Pharmacy.ToString().ToLower())));

                opt.AddPolicy("hrm-office", policy => policy.RequireAssertion(context =>
                    context.User.HasClaim(c => c.Type == "OfficeModule" && c.Value == EModule.HRM.ToString().ToLower())));

                //opt.AddPolicy("hospital-office", policy => policy.RequireAssertion(context =>
                //    context.User.HasClaim(c => c.Type == "OfficeModule" && c.Value == EModule.Hospital.ToString().ToLower())));

                //opt.AddPolicy("pathology-office", policy => policy.RequireAssertion(context =>
                //    context.User.HasClaim(c => c.Type == "OfficeModule" && c.Value == EModule.Pathology.ToString().ToLower())));

                //opt.AddPolicy("pharmacy-office", policy => policy.RequireAssertion(context =>
                //    context.User.HasClaim(c => c.Type == "OfficeModule" && c.Value == EModule.Pharmacy.ToString().ToLower())));
            });

            if (Configuration.GetSection("IdentityServer") != null && Convert.ToBoolean(Configuration["IdentityServer:Enable"]))
            {
                //services.ConfigureApplicationCookie(options =>
                //{
                //    options.Cookie.SameSite = SameSiteMode.None;
                //});

                services.AddAuthentication(options =>
                {
                    options.DefaultScheme = "cookie";
                    options.DefaultChallengeScheme = "oidc"; 
                })
                    .AddCookie("cookie", x =>
                    {
                        x.ExpireTimeSpan = TimeSpan.FromMinutes(30);
                        x.Cookie.SameSite = SameSiteMode.None;
                    })
                    .AddOpenIdConnect("oidc", options =>
                    {
                        options.Authority = Configuration["IdentityServer:Endpoint"];
                        options.ClientId = Configuration["IdentityServer:ClientID"];
                        //options.ClientSecret = Configuration["IdentityServer:ClientSecret"];
                        options.SignInScheme = "cookie";
                        options.RequireHttpsMetadata = false;
                        options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
                        {
                            NameClaimType = "name",
                            RoleClaimType = "role"
                        };

                        //options.CallbackPath = "/signin-oidc";

                        options.Events.OnRedirectToIdentityProvider = x =>
                        {
                            x.ProtocolMessage.RedirectUri = Configuration["IdentityServer:RedirectUri"];
                            return Task.FromResult(0);
                        };

                        options.Events.OnTokenValidated = ctx =>
                        {
                            var systemUser = ctx.HttpContext.RequestServices.GetRequiredService<ErpSystem.SystemUser>();
                            var systemUsername = ctx.Principal.FindFirst("name").Value;

                            var u = systemUser.GetUser(systemUsername);
                            var claims = new List<Claim>{
                                    new Claim("UserId", u.Id.ToString()),
                                    new Claim("UserName", u.UserName),
                                    new Claim(ClaimTypes.Role, u.IsAdmin ? "admin" : "user")
                            };

                            var userModules = systemUser.UserModules(u.Id);
                            var officeModules = systemUser.OfficeModules();

                            foreach (var m in userModules)
                            {
                                claims.Add(new Claim("UserModule", m.Name.ToLower()));
                            }

                            foreach (var m in officeModules)
                            {
                                claims.Add(new Claim("OfficeModule", m.Name.ToLower()));
                            }

                            var appIdentity = new ClaimsIdentity(claims);
                            ctx.Principal.AddIdentity(appIdentity);

                            return Task.FromResult(0);
                        };
                    });
            }
            else
            {
                services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
                    .AddCookie(options =>
                    {
                        options.ExpireTimeSpan = TimeSpan.FromMinutes(30);
                        options.AccessDeniedPath = "/home/unauthorized";
                        options.LoginPath = "/user/login";
                        options.LogoutPath = "/user/logoff";
                    });
            }


            services.Configure<CookiePolicyOptions>(options =>
            {
                options.CheckConsentNeeded = context => true;
                options.MinimumSameSitePolicy = SameSiteMode.None;
            });

            services.AddLocalization(options => options.ResourcesPath = "Resources");

            services.Configure<KestrelServerOptions>(options =>
            {
                options.Limits.MaxRequestBodySize = 104857600; // 100 MB
            });

            services.AddControllersWithViews(config =>
            {
                //config.ModelBinderProviders.Insert(0, new TrimModelBinderProvider());
                config.Filters.Add(new SoftechERPGlobalFilter());
                config.Filters.Add(new IdentityServer.IdentityServerActionFilter());
                //config.EnableEndpointRouting = false;
                config.MaxModelBindingCollectionSize = 104857600;
            })
                .AddViewLocalization(LanguageViewLocationExpanderFormat.Suffix)
                .AddDataAnnotationsLocalization()
                .AddNewtonsoftJson(options =>
                {
                    options.SerializerSettings.ContractResolver = new Newtonsoft.Json.Serialization.DefaultContractResolver();
                    options.SerializerSettings.DateFormatHandling = DateFormatHandling.IsoDateFormat;
                })
                .SetCompatibilityVersion(CompatibilityVersion.Version_3_0);

            services.Configure<RequestLocalizationOptions>(options =>
            {
                var supportedCultures = new List<CultureInfo>
                    {
                        new CultureInfo("en-US"),
                        new CultureInfo("np")
                    };

                options.DefaultRequestCulture = new RequestCulture("np");
                options.SupportedCultures = supportedCultures;
                options.SupportedUICultures = supportedCultures;
            });

            services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();

            RegisterDependencies(services);
            services.AddSession();
            services.AddScoped<AppConfig>();
            services.AddDistributedMemoryCache();
            services.AddMemoryCache();
            services.AddScoped<TenantContext>();
            services.AddScoped<TenantStore>();
            services.AddScoped<SessionData>();
            services.AddScoped<HrmUtility>();
            services.AddScoped<SMSHelper>();

            services.AddSignalR();
            //services.AddHostedService<ScheduledEmailSmsCallerService>();
            DI.Initialize(services);

            if (Configuration["UseMultiTenancy"]?.ToLower() == "true")
            {
                // Register your Migrator hosted service
                services.AddHostedService<TenantDbMigrationService>();
            }
        }

        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {
            //if (env.IsDevelopment())
            //{
            //    app.UseDeveloperExceptionPage();
            //}
            //else
            //{
            //    app.UseExceptionHandler("/home/error");
            //}

            app.UseDeveloperExceptionPage();

            var supportedCultures = new[]
            {
                new CultureInfo("en-US"),
                new CultureInfo("np"),
            };

            app.UseRequestLocalization(new RequestLocalizationOptions
            {
                DefaultRequestCulture = new RequestCulture("np"),
                // Formatting numbers, dates, etc.
                SupportedCultures = supportedCultures,
                // UI strings that we have localized.
                SupportedUICultures = supportedCultures
            });
            app.UseStaticFiles();
            if (Configuration["UseMultiTenancy"].ToLower() == "true")
            {
                app.UseMiddleware<TenantResolver>();
            }

            app.UseRouting();
            app.UseAuthentication();
            app.UseAuthorization();
            //app.UseCookiePolicy();

            //app.UseSignalR(routes =>
            //{
            //    routes.MapHub<NotificationHub>("/notificationHub");
            //});
            
            app.UseEndpoints(endpoints =>
            {
                //endpoints.MapControllers();
                endpoints.MapControllerRoute(
                        name: "areas",
                        pattern: "{area:exists}/{controller=home}/{action=index}/{id?}");
                endpoints.MapControllerRoute(
                    name: "default",
                    pattern: "{controller=home}/{action=index}/{id?}");
                //endpoints.MapRazorPages();
                endpoints.MapHub<NotificationHub>("/notificationHub");

                // line below is added by balibabu
                 endpoints.MapAreaControllerRoute(name:"areas",areaName:"areas",pattern: "{area:exists}/{controller=home}/{action=index}/{id?}");
            });

            app.UseForwardedHeaders(new ForwardedHeadersOptions
            {
                ForwardedHeaders = ForwardedHeaders.XForwardedProto
            });
        }

        private void RegisterDependencies(IServiceCollection services)
        {
            services.AddScoped<APIModel.DocumentAPIHelper>();
            //services.AddSingleton<INotificationService, NotificationService>();
            new SystemDependency().RegisterDependencies(services);
            new HrDependency().RegisterDependencies(services);
            new AdminDependency().RegisterDependencies(services);
        }
    }
}

