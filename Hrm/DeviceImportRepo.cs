using Helper;
using Helper.MultiTenancy;
using Hrm.Models;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Runtime.InteropServices.ComTypes;
using System.Text;

namespace Hrm
{
    public class DeviceImportRepo
    {
        private IConfiguration _config;
        private readonly AppConfig _Appconfig;
        private  string connectionString;
        public DeviceImportRepo(IConfiguration config,TenantContext tenant, AppConfig Appconfig)
        {
            _config = config;
            _Appconfig = Appconfig;
            if (_Appconfig.IsMultiTenancy)
            {
                this.connectionString = tenant.ConnectionString;
            }
            else
            {
                this.connectionString = _Appconfig.GetValue("HrDbConnection");
            }

        }
       
        public bool SaveLogDataBatch(List<LogDataBLL> devicedata, out string message)
        {
            int row = 0;
            message = "";
            long savedRecord = 0;
            int progress = 0;
            //using (SqlConnection connection = new SqlConnection(_config.GetSection("AppSettings:HrDBConnection").Value))
            using (SqlConnection connection = new SqlConnection(connectionString))

            {
                String remarks = "json/dat import " + DateTime.Now.ToString("yyyy.MM.dd");
                var tablename = "Imp_" + DateTime.Now.ToString("yyyyMMddhhmmssfff");
                try
                {
                    //create import table
                    SqlCommand ddl = connection.CreateCommand();
                    ddl.CommandText = "CreateImportTable";
                    ddl.CommandType = CommandType.StoredProcedure;
                    ddl.Parameters.Add(new SqlParameter("@tablename", tablename));

                    connection.Open();
                    ddl.ExecuteNonQuery();

                    DataTable dtLogData = new DataTable();
                    dtLogData.Columns.Add(new DataColumn("OfficeId", typeof(int)));
                    dtLogData.Columns.Add(new DataColumn("DeviceId", typeof(int)));
                    dtLogData.Columns.Add(new DataColumn("IpAddress", typeof(string)));
                    dtLogData.Columns.Add(new DataColumn("EmployeeNo", typeof(int)));
                    dtLogData.Columns.Add(new DataColumn("VerifyMode", typeof(int)));
                    dtLogData.Columns.Add(new DataColumn("InOutMode", typeof(int)));
                    dtLogData.Columns.Add(new DataColumn("DateTime", typeof(DateTime)));
                    dtLogData.Columns.Add(new DataColumn("Remarks", typeof(string)));

                    foreach (var log in devicedata)
                    {
                        DataRow ro = dtLogData.NewRow();
                        ro["OfficeId"] = log.OfficeId;
                        ro["DeviceId"] = log.OfficeDeviceId;
                        ro["IpAddress"] = log.IpAddress;
                        ro["EmployeeNo"] = log.EnrollNumber;
                        ro["VerifyMode"] = log.VerifyMode;
                        ro["InOutMode"] = log.InOutMode;
                        ro["DateTime"] = new DateTime(log.dwYear, log.dwMonth, log.dwDay, log.dwHour, log.dwMinute, 0);
                        ro["Remarks"] = remarks + " " + log.OfficeId;

                        dtLogData.Rows.Add(ro);
                    }

                    SqlBulkCopy context = new SqlBulkCopy(connection);
                    context.DestinationTableName = tablename;
                    context.NotifyAfter = 1000;
                    context.SqlRowsCopied += (obj, evt) =>
                    {
                        progress = (int)(((decimal)evt.RowsCopied / devicedata.Count) * 100);

                        savedRecord = evt.RowsCopied;
                    };

                    context.WriteToServer(dtLogData);

                    savedRecord = dtLogData.Rows.Count;

                    SqlCommand cmd2 = connection.CreateCommand();
                    cmd2.CommandText = "MergeImportData";
                    cmd2.CommandTimeout = 300;
                    cmd2.CommandType = CommandType.StoredProcedure;
                    cmd2.Parameters.Add(new SqlParameter("@tablename", tablename));
                    cmd2.ExecuteNonQuery();

                    if (savedRecord > 0)
                    {
                        message = "Success";
                        return true;
                    }
                    else
                    {
                        message = "No data saved in database.";
                        return true;
                    }
                }
                catch (SqlException mysqlex)
                {
                    message = "MySqlError " + mysqlex.Message;
                    return false;
                }
                catch (Exception ex)
                {
                    message = "Error " + ex;
                    return false;
                }
                finally
                {
                    //Drop Table if exist
                    SqlCommand cmd3 = connection.CreateCommand();
                    cmd3.CommandText = "IF OBJECT_ID('" + tablename + "', 'U') IS NOT NULL " +
                                       "Drop Table " + tablename;
                    cmd3.ExecuteNonQuery();
                }
            }
        }

        public bool SaveLogDataInAutopushLog(List<LogDataBLL> devicedata,out string message,  int deviceId = 0)
        {
            try
            {
                string json = JsonConvert.SerializeObject(devicedata);
                //using (SqlConnection conn = new SqlConnection(_config.GetSection("AppSettings:HrDBConnection").Value))
                using (SqlConnection conn = new SqlConnection(connectionString))

                {
                    using (SqlCommand scmd = conn.CreateCommand())
                    {
                        scmd.CommandType = CommandType.StoredProcedure;
                        scmd.CommandText = "Autopush_SaveLog";
                        scmd.Parameters.Add(new SqlParameter("@deviceId", deviceId));
                        scmd.Parameters.Add(new SqlParameter("@json", json));

                        if (conn.State != ConnectionState.Open)
                            conn.Open();

                        scmd.ExecuteNonQuery();

                        message = "Success";
                    }
                }

                return true;
            }
            catch (Exception ex)
            {
                message = "Error " + ex.InnerException != null ? ex.InnerException.InnerException != null ? ex.InnerException.InnerException.Message : ex.InnerException.Message : ex.Message;
            }

            return false;
        }
    }
}
