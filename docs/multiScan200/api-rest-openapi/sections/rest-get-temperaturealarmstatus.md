# GET /temperatureAlarmStatus

> multiScan200 API | REST | OpenAPI V1.1.0 › Backup, Restore, and Firmware Update › Inputs and Outputs

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#rest-get-temperaturealarmstatus

Returns the current temperature alarm status.

**Try the request**

Copy this command into a terminal. In Windows PowerShell, use `curl.exe` instead of `curl`.

```bash
curl --request GET "http://192.168.0.1/api/temperatureAlarmStatus"
```

**Responses**

**Status `200`**

**Media type: `application/json`**
| `header` |

**Fields:** [ResponseHeader](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#schema-responseheader)

 |
| --- | --- |
| `data` |

`temperatureAlarmStatus`

**Type:** boolean · **Default:** false

 |
