package com.ecommerce

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.web.bind.annotation.*
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.data.redis.core.RedisTemplate
import javax.persistence.*

@SpringBootApplication
class AnalyticsServiceApplication

fun main(args: Array<String>) {
    runApplication<AnalyticsServiceApplication>(*args)
}

@Entity
@Table(name = "vendor_analytics")
data class VendorAnalytics(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,
    val vendorId: Long,
    val views: Int = 0,
    val sales: Int = 0,
    val revenue: Double = 0.0,
    val rating: Double = 0.0
)

@RestController
@RequestMapping("/api/analytics")
class AnalyticsController {
    
    @Autowired
    lateinit var redisTemplate: RedisTemplate<String, Any>
    
    @GetMapping("/vendor/{vendorId}")
    fun getVendorStats(@PathVariable vendorId: Long): VendorStats {
        // Get from cache or compute
        val cached = redisTemplate.opsForValue().get("vendor_stats_$vendorId")
        if (cached != null) return cached as VendorStats
        
        val stats = computeVendorStats(vendorId)
        redisTemplate.opsForValue().set("vendor_stats_$vendorId", stats)
        return stats
    }
    
    @PostMapping("/track")
    fun trackEvent(@RequestBody event: AnalyticsEvent) {
        // Process analytics event
        processEvent(event)
    }
}
