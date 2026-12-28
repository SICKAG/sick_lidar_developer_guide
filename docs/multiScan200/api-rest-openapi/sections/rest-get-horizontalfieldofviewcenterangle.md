# GET /horizontalFieldOfViewCenterAngle

> multiScan200 API | REST | OpenAPI V1.1.0 › Backup, Restore, and Firmware Update › Basic Settings

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#rest-get-horizontalfieldofviewcenterangle

Returns/sets the horizontal field of view center angle.

**Try the request**

Copy this command into a terminal. In Windows PowerShell, use `curl.exe` instead of `curl`.

```bash
curl --request GET "http://192.168.0.1/api/horizontalFieldOfViewCenterAngle"
```

**Responses**

**Status `200`**

**Media type: `application/json`**
| `header` |

**Fields:** [ResponseHeader](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#schema-responseheader)

 |
| --- | --- |
| `data` |

`horizontalFieldOfViewCenterAngle`

**Type:** integer · **Default:** 0 · **Minimum:** -1800000 · **Maximum:** 1800000

 |
