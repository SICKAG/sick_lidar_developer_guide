# POST /rosPointCloud2Content

> multiScan200 API | REST | OpenAPI V1.1.0 › Backup, Restore, and Firmware Update › Measurement Data Output

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#rest-post-rospointcloud2content

Returns/sets the content of the published PointCloud2 topics.

This function requires at least user level: Authorized Client.

**Editable JSON template**

```json
{
  "header": {
    "nonce": "<nonce from authentication>",
    "opaque": "<opaque from authentication>",
    "realm": "SICK Sensor",
    "response": "<response from authentication>",
    "user": "AuthorizedClient"
  },
  "data": {
    "rosPointCloud2Content": {
      "includeRssi": false,
      "includeProperties": false,
      "includeTimeOffset": false,
      "includeRing": false
    }
  }
}
```

**Try the request**

Protected requests need challenge-response authentication, so `curl` alone cannot send them; use the [Python script on the REST Interface page](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication).

**Request body**

**Required:** true

**Media type: `application/json`**
| `header` |

**Fields:** [PostBodyHeader](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#schema-postbodyheader)

 |
| --- | --- |
| `data` |

`rosPointCloud2Content`
| `includeRssi` |

**Type:** boolean · **Default:** false

 |
| `includeProperties` |

**Type:** boolean · **Default:** false

 |
| `includeTimeOffset` |

**Type:** boolean · **Default:** false

 |
| `includeRing` |

**Type:** boolean · **Default:** false

 |

 |

**Responses**

**Status `200`**

**Media type: `application/json`**

`header`

**Fields:** [ResponseHeader](https://sickag.github.io/sick_lidar_developer_guide/multiScan200/api-rest-openapi/#schema-responseheader)
