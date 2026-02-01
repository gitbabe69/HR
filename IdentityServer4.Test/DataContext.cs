using Erp.IdentityProvider.Quickstart.Account;
using IdentityServer4.Test.Quickstart.Account;
using Microsoft.Extensions.Configuration;
using Microsoft.Practices.EnterpriseLibrary.Data;
using Microsoft.Practices.EnterpriseLibrary.Data.Sql;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.Common;
using System.Linq;
using System.Reflection;
using System.Threading.Tasks;

namespace Erp.IdentityProvider
{
    public class DataContext
    {
        private IConfiguration _config;
        private Database _db;
        public DataContext(IConfiguration configuration)
        {
            _config = configuration;
            _db = new SqlDatabase(_config.GetConnectionString("DefaultConnection"));
        }

        public void PostRegistration(RegisterViewModel model)
        {
            using (DbCommand cmd = _db.GetStoredProcCommand("[PostRegistration]"))
            {
                _db.AddInParameter(cmd, "@username", System.Data.DbType.String, model.Username);
                _db.AddInParameter(cmd, "@displayName", System.Data.DbType.String, model.DisplayName);
                _db.AddInParameter(cmd, "@isEmployee", System.Data.DbType.Boolean, model.IsEmployee);
                _db.AddInParameter(cmd, "@employeeId", System.Data.DbType.Int32, model.EmployeeId);
                _db.AddInParameter(cmd, "@email", DbType.String, model.Email);

                _db.ExecuteNonQuery(cmd);
            }
        }

        public List<EmployeeDropdownViewModel> GetEmployeeDropdownForRegistration()
        {
            using (DbCommand cmd = _db.GetStoredProcCommand("[GetEmployeeForRegistration]"))
            {
                DataTable dtData = _db.ExecuteDataSet(cmd).Tables[0];
                return ConvertTo<EmployeeDropdownViewModel>(dtData);
            }
        }

        #region Database Method    
        public List<T> ConvertTo<T>(DataTable datatable) where T : new()
        {
            List<T> Temp = new List<T>();
            try
            {
                List<string> columnsNames = new List<string>();
                foreach (DataColumn DataColumn in datatable.Columns)
                    columnsNames.Add(DataColumn.ColumnName);
                Temp = datatable.AsEnumerable().ToList().ConvertAll<T>(row => getObject<T>(row, columnsNames));
                return Temp;
            }
            catch
            {
                return Temp;
            }
        }
        public T getObject<T>(DataRow row, List<string> columnsName) where T : new()
        {
            T obj = new T();
            try
            {
                string columnname = "";
                string value = "";
                PropertyInfo[] Properties;
                Properties = typeof(T).GetProperties();
                foreach (PropertyInfo objProperty in Properties)
                {
                    columnname = columnsName.Find(name => name.ToLower() == objProperty.Name.ToLower());
                    if (!string.IsNullOrEmpty(columnname))
                    {
                        value = row[columnname].ToString();
                        if (!string.IsNullOrEmpty(value))
                        {
                            if (Nullable.GetUnderlyingType(objProperty.PropertyType) != null)
                            {
                                value = row[columnname].ToString().Replace("$", "").Replace(",", "");
                                objProperty.SetValue(obj, Convert.ChangeType(value, Type.GetType(Nullable.GetUnderlyingType(objProperty.PropertyType).ToString())), null);
                            }
                            else
                            {
                                value = row[columnname].ToString();
                                objProperty.SetValue(obj, Convert.ChangeType(value, Type.GetType(objProperty.PropertyType.ToString())), null);
                            }
                        }
                    }
                }
                return obj;
            }
            catch (Exception ex)
            {
                return obj;
            }
        }
        #endregion
    }
}
