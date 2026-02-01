using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace Hrm.Migration
{
    public class TenantDbMigrationService : BackgroundService
    {
        private readonly IConfiguration _config;
        private readonly ILogger<TenantDbMigrationService> _logger;
        private readonly string _tenantDBConnectionString;
        private readonly string _tenantDbScripts;
        private readonly string _updateSql = "Update dbo.Tenant Set LastUpdatedRun = GETDATE(), LastError = @error Where Id = @id";

        public TenantDbMigrationService(IConfiguration config, ILogger<TenantDbMigrationService> logger)
        {
            _config = config;
            _logger = logger;
            _tenantDBConnectionString = _config["AppSettings:DbTenantConnection"];
            _tenantDbScripts = GetTenantDbScripts();
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Database migration service starting.");

            try
            {
                // 2. Fetch tenant connection strings
                var dtConnectionStrings = await FetchTenantConnectionStringsAsync(stoppingToken);

                // 3. Create a list of tasks for each tenant migration
                var migrationTasks = new List<Task>();
                foreach (DataRow row in dtConnectionStrings.Rows)
                {
                    // Capture the row in a local variable to prevent race conditions
                    var localRow = row;
                    migrationTasks.Add(RunTenantMigrationAsync(localRow, stoppingToken));
                }

                // 4. Wait for all tenant migrations to complete
                await Task.WhenAll(migrationTasks);
            }
            catch (OperationCanceledException)
            {
                _logger.LogWarning("Database migration was canceled.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unhandled error occurred during database migration.");
            }

            _logger.LogInformation("Database migration service finished.");
        }

        private string GetTenantDbScripts()
        {
            string tableScripts = QueryBuilder.GetCommandText["Hrm.Migration", "Scripts"];
            string spScripts = QueryBuilder.GetCommandText["Hrm.Migration", "StoreProcedureAndFunctions"];
            return tableScripts + " " + spScripts;
        }

        private async Task<DataTable> FetchTenantConnectionStringsAsync(CancellationToken stoppingToken)
        {
            var dt = new DataTable();
            try
            {
                await using var conn = new SqlConnection(_tenantDBConnectionString);
                await conn.OpenAsync(stoppingToken);
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = "Select Id, ConnectionString from dbo.Tenant where ConnectionString is not null";
                using var adpt = new SqlDataAdapter(cmd);
                await Task.Run(() => adpt.Fill(dt), stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to fetch tenant connection strings.");
                throw;
            }
            return dt;
        }

        private async Task RunTenantMigrationAsync(DataRow row, CancellationToken stoppingToken)
        {
            string tenantConnectionString = row["ConnectionString"].ToString();
            int id = row.Field<int>("Id");
            string error = string.Empty;

            try
            {
                await using var conn = new SqlConnection(tenantConnectionString);
                await conn.OpenAsync(stoppingToken);
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = _tenantDbScripts;
                await cmd.ExecuteNonQueryAsync(stoppingToken);
                _logger.LogInformation("Successfully migrated tenant database for ID {TenantId}.", id);
            }
            catch (Exception ex)
            {
                error = ex.InnerException?.InnerException?.Message ?? ex.InnerException?.Message ?? ex.Message;
                _logger.LogError(ex, "Failed to migrate tenant database for ID {TenantId}.", id);
            }
            finally
            {
                await UpdateMigrationLogAsync(id, error, stoppingToken);
            }
        }

        private async Task UpdateMigrationLogAsync(int id, string error, CancellationToken stoppingToken)
        {
            try
            {
                await using var conn = new SqlConnection(_tenantDBConnectionString);
                await conn.OpenAsync(stoppingToken);
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = _updateSql;
                cmd.Parameters.Add(new SqlParameter("@error", SqlDbType.NVarChar) { Value = (object)error ?? DBNull.Value });
                cmd.Parameters.Add(new SqlParameter("@id", SqlDbType.Int) { Value = id });
                await cmd.ExecuteNonQueryAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update migration log for ID {TenantId}.", id);
            }
        }
    }
}
