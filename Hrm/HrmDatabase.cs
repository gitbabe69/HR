using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Text;

namespace Hrm
{
    public class HrmDatabase
    {
        private AppConfig _config;
        private readonly string connectionString;
        public HrmDatabase(AppConfig config, TenantContext tenant)
         {
            _config = config;
            if (_config.IsMultiTenancy)
            {
                this.ConnectionString = tenant.ConnectionString;
            }
            else
            {
                this.ConnectionString = _config.GetValue("HrDbConnection");
            }
        }

        public HrmDatabase(string connectionString)
        {
            ConnectionString = connectionString;
        }
        public string ConnectionString { get; set; }

        public DataSet ExecuteDataSet(CommandType cmdType, string cmdString, IEnumerable<SqlParameter> sqlParameters = null)
        {
            SqlConnection cn = new SqlConnection(this.ConnectionString);
            SqlCommand cmd = new SqlCommand();
            SqlDataAdapter da = new SqlDataAdapter(cmd);
            DataSet ds = new DataSet();

            cmd.CommandType = cmdType;
            cmd.CommandText = cmdString;
            if (sqlParameters != null)
            {
                cmd.Parameters.AddRange(sqlParameters.ToArray());
            }

            cmd.Connection = cn;
            da.Fill(ds);
            cmd.Parameters.Clear();
            return ds;
        }

        public DataTable ExecuteDataTable(CommandType cmdType, string cmdString, IEnumerable<SqlParameter> sqlParameters = null)
        {
            var ds = this.ExecuteDataSet(cmdType, cmdString, sqlParameters);
            return ds.Tables[0];
        }

        public DbResponse ExecuteScalar(CommandType cmdType, string cmdString, IEnumerable<SqlParameter> sqlParameters = null, int cmdTimeout = 0)
        {
            try
            {
                SqlConnection cn = new SqlConnection(this.ConnectionString);
                SqlCommand cmd = new SqlCommand
                {
                    CommandType = cmdType,
                    CommandText = cmdString
                };
                if(cmdTimeout >  0)
                {
                    cmd.CommandTimeout = cmdTimeout;
                }

                if (sqlParameters != null)
                {
                    cmd.Parameters.AddRange(sqlParameters.ToArray());
                }

                cmd.Connection = cn;

                if (cn.State != ConnectionState.Open)
                {
                    cn.Open();
                }

                object result = cmd.ExecuteScalar();
                cmd.Parameters.Clear();
                cn.Close();
                cn.Dispose();
                return new DbResponse() { Response = result };
            }
            catch (SqlException ex)
            {
                return new DbResponse
                {
                    Message = ex.Message,
                    HasError = true
                };
            }
        }

        public DbResponse ExecuteScalarString(CommandType cmdType, string cmdString, IEnumerable<SqlParameter> sqlParameters = null)
        {
            try
            {
                SqlConnection cn = new SqlConnection(this.ConnectionString);
                SqlCommand cmd = new SqlCommand
                {
                    CommandType = cmdType,
                    CommandText = cmdString
                };

                if (sqlParameters != null)
                {
                    cmd.Parameters.AddRange(sqlParameters.ToArray());
                }

                cmd.Connection = cn;
                cmd.CommandTimeout = 60;

                if (cn.State != ConnectionState.Open)
                {
                    cn.Open();
                }

                SqlDataReader reader = cmd.ExecuteReader();
                StringBuilder sb = new StringBuilder();
                while (reader.Read()) sb.Append(reader.GetSqlString(0).Value);

                cmd.Parameters.Clear();
                cn.Close();
                cn.Dispose();
                return new DbResponse() { Response = sb.ToString() };
            }
            catch (SqlException ex)
            {
                return new DbResponse
                {
                    Message = ex.Message,
                    HasError = true
                };
            }
        }

        public DbResponse ExecuteNonQuery(CommandType cmdType, string cmdString, IEnumerable<SqlParameter> sqlParameters = null)
        {
            SqlConnection cn = new SqlConnection(this.ConnectionString);
            var cmd = new SqlCommand
            {
                CommandType = cmdType,
                CommandText = cmdString
            };
            if (sqlParameters != null)
            {
                cmd.Parameters.AddRange(sqlParameters.ToArray());
            }

            cmd.Connection = cn;
            int response = 0;
            cn.Open();
            try
            {
                response = cmd.ExecuteNonQuery();
                cmd.Parameters.Clear();
                return new DbResponse() { Message = "success" };
            }
            catch (SqlException ex)
            {
                return new DbResponse
                {
                    HasError = true,
                    Message = ex.Message,
                    Response = response
                };
            }
            finally
            {
                if (cn.State == ConnectionState.Open)
                {
                    cn.Close();
                }
                cn.Dispose();
            }
        }
    }
}
