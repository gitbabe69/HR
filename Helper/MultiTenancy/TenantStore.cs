using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Data.SqlTypes;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Helper.MultiTenancy
{
    public class TenantStore
    {
        private string _connectionString;
        private TenantContext _tenantContext;

        public TenantStore(IConfiguration config, TenantContext tenantContext)
        {
            _connectionString = config["AppSettings:DbTenantConnection"];
            _tenantContext = tenantContext;
        }

        public async Task SetCurrentTenantByDomain(string domain)
        {
            using (SqlConnection _conn = new SqlConnection(_connectionString))
            {
                string querry = @"SELECT Id,  Name , Domain, Application , ConnectionString, 
                                     OfficeUrl, AutopushApi, PISVersionEnable, DocumentApiEnable, 
                                      DocumentAPIUrl,IsLeaveApplPosting, AmcApiUrl, AmcClient_Id, Amclogpath
                                         From dbo.Tenant where Domain= @domain and Application='HRM'";
                using(SqlCommand cmd = _conn.CreateCommand())
                {
                    cmd.CommandText = querry;
                    cmd.CommandType =  System.Data.CommandType.Text;
                    cmd.Parameters.Add(new SqlParameter("domain", domain));

                    if(_conn.State != ConnectionState.Open) 
                        _conn.Open();
                    var reader = await cmd.ExecuteReaderAsync();
                    reader.Read();

                    _tenantContext.Id=  reader.GetInt32("Id");
                    _tenantContext.Name= reader.GetString("Name");
                    _tenantContext.Domain = domain;
                    _tenantContext.Application = reader.GetString("Application");
                    _tenantContext.ConnectionString = reader.GetString("ConnectionString");
                    _tenantContext.OfficeUrl = reader.GetString("OfficeUrl");
                    _tenantContext.AutopushApi = reader.GetString("AutopushApi");
                    _tenantContext.PISVersionEnable = reader.GetBoolean("PISVersionEnable");
                    _tenantContext.DcoumentApiEnable = reader.GetBoolean("DocumentApiEnable");
                    _tenantContext.DocumentAPIUrl = reader.GetString("DocumentAPIUrl");
                    _tenantContext.IsLeaveApplPosting = reader.GetBoolean("IsLeaveApplPosting");
                    _tenantContext.AmcApiUrl = reader.GetString("AmcApiUrl");
                    _tenantContext.AmcClient_Id = reader.GetString("AmcClient_Id");
                    _tenantContext.Amclogpath = reader.GetString("Amclogpath");
                }
            }
        }

    }
}
