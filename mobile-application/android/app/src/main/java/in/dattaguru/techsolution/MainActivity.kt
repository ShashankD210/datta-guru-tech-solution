package in.dattaguru.techsolution

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.enableEdgeToEdge
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.weight
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.Image
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONException
import org.json.JSONObject
import java.io.IOException
import java.security.MessageDigest
import java.net.HttpURLConnection
import java.net.URL

private val navy = androidx.compose.ui.graphics.Color(0xFF1E3A5F)
private val serviceList = listOf(
    Service("IT Infrastructure Management", "Coordinated support for business systems, data centers, hardware, and planned infrastructure improvements.", "Reliable infrastructure helps reduce avoidable disruption and gives teams a clear path for maintaining and improving essential systems.", "We review your environment and priorities, agree the scope, then coordinate support and improvement work with your team."),
    Service("Networking", "Planning, deployment, and operational support for the networks that connect users, sites, and systems.", "Stable network connections help people access business applications and communicate reliably across locations.", "We assess your sites and connectivity needs, then agree a practical plan for implementation or ongoing support."),
    Service("Cybersecurity Solutions", "Advisory and assessment planning to identify security gaps, strengthen defenses, and prioritize remediation.", "Understanding security risks helps organizations make informed decisions to protect their systems, information, and operations.", "We discuss your objectives, define an authorized scope, and provide findings with practical remediation guidance."),
    Service("IT Audit & GRC", "Guidance on IT controls, governance, risk management, audit readiness, and compliance preparation.", "Clear controls and documented practices help teams understand responsibilities, address gaps, and prepare for relevant reviews.", "We clarify your objectives, review existing practices, and identify actions aligned with your requirements and risk priorities."),
    Service("Hardware Maintenance", "Diagnostics, maintenance coordination, and lifecycle planning for servers and network equipment.", "Regular attention can surface equipment issues earlier and help organizations plan repairs or replacements before disruption grows.", "We review equipment and support needs, then coordinate agreed repairs, upkeep, or replacement planning."),
    Service("Software Installation & Licensing", "Installation and configuration of business software, with coordination for customer-provided licenses.", "A planned setup helps software work with your environment and ensures licensing responsibilities are considered before deployment.", "We confirm system requirements and license responsibilities, agree implementation steps, then coordinate the installation."),
    Service("Data Center Operations Maintenance", "Routine operational checks, maintenance planning, and issue coordination for data-center infrastructure.", "Consistent oversight helps teams spot operational concerns and maintain dependable systems that support business services.", "We review operating requirements, agree maintenance activities and access procedures, and coordinate approved work."),
    Service("Cloud Computing", "Advisory and migration planning for workloads on AWS, Google Cloud, and Microsoft Azure.", "A considered cloud approach helps align workloads with business needs while accounting for security, reliability, and ongoing costs.", "We review your infrastructure, workloads, and goals, then outline cloud options and a migration or support approach."),
    Service("Remote Support Assistance", "Helpdesk and engineering assistance delivered remotely using customer-approved access and support channels.", "Remote help can resolve many technical issues without waiting for an on-site visit, supporting teams across different locations.", "We agree supported systems, secure access, contact channels, and escalation expectations before assisting remotely."),
    Service("Annual Maintenance Contracts", "A planned schedule of maintenance and support activities defined for an agreed service period and scope.", "An agreed plan clarifies responsibilities and helps organizations schedule upkeep; the right coverage depends on each environment.", "We review covered systems and priorities, then document maintenance activities, responsibilities, and service expectations.")
)

private val faqItems = listOf(
    "How do you scope a project?" to "We discuss your requirements, current environment, constraints, and desired outcomes. Scope, responsibilities, timeline, and cost are confirmed in a written proposal.",
    "How quickly can technical staff be deployed?" to "Availability and start dates depend on the role, location, and agreed requirements. We confirm timelines after reviewing the request.",
    "Are your services backed by service-level agreements?" to "Service levels, response targets, coverage hours, and escalation paths can be defined in a written agreement when applicable. They are not guaranteed unless included in the agreed contract.",
    "What cybersecurity and compliance frameworks do you assist with?" to "Our advisory may cover security readiness, remediation planning, control documentation, ISO 27001 implementation support, and privacy readiness. Certification and independent attestations require appropriately authorized or accredited providers.",
    "Do you offer customized Annual Maintenance Contracts?" to "Maintenance scope can be planned for systems and equipment based on the environment, coverage needs, and agreed responsibilities.",
    "How is project cost estimated?" to "Estimates depend on scope, requirements, delivery timelines, and any third-party products or services. Contact us for a tailored proposal."
)

private data class SecurityTier(val name: String, val features: List<String>)

private val securityTiers = listOf(
    SecurityTier("Basic", listOf("On-demand checks of user-selected files", "Clear scan results and guidance")),
    SecurityTier("Silver", listOf("Batch selection of supported files", "Session scan history")),
    SecurityTier("Gold", listOf("Exportable scan reports", "Shareable evidence for a support request")),
    SecurityTier("Platinum", listOf("Organization readiness checklist", "Priority support request and deployment guidance"))
)

private enum class AppTab(val label: String, val marker: String) {
    Home("Home", "⌂"),
    Services("Services", "◈"),
    Company("Company", "◎"),
    More("More", "⋯"),
    Contact("Contact", "✉")
}

private data class Service(val title: String, val what: String, val why: String, val how: String)
private data class ClientReview(val name: String, val company: String, val rating: Int, val comment: String)
private sealed interface ReviewState {
    data object Loading : ReviewState
    data class Loaded(val reviews: List<ClientReview>) : ReviewState
    data class Failed(val message: String) : ReviewState
}

private data class NewsArticle(val title: String, val url: String, val source: String, val region: String, val publishedAt: String?)
private sealed interface NewsState {
    data object Loading : NewsState
    data class Loaded(val articles: List<NewsArticle>, val sourceCount: Int) : NewsState
    data class Failed(val message: String) : NewsState
}

private data class FileScanResult(val name: String, val sizeBytes: Long, val sha256: String, val warnings: List<String>)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme(colorScheme = lightColorScheme(primary = navy, secondary = androidx.compose.ui.graphics.Color(0xFF2E7D7B))) {
                Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
                    DattaGuruApp()
                }
            }
        }
    }
}

@Composable
private fun DattaGuruApp() {
    var selectedTab by remember { mutableStateOf(AppTab.Home) }
    var selectedService by remember { mutableStateOf<Service?>(null) }
    var selectedMorePage by remember { mutableStateOf<String?>(null) }
    var splashVisible by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        delay(1_350)
        splashVisible = false
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Scaffold(
            bottomBar = {
                NavigationBar {
                    AppTab.entries.forEach { tab ->
                        NavigationBarItem(
                            selected = selectedTab == tab,
                            onClick = {
                                selectedTab = tab
                                selectedService = null
                                selectedMorePage = null
                            },
                            icon = { Text(tab.marker) },
                            label = { Text(tab.label) }
                        )
                    }
                }
            }
        ) { padding ->
            AnimatedContent(
                targetState = selectedTab,
                transitionSpec = {
                    (fadeIn(tween(220)) + slideInHorizontally(tween(220)) { it / 18 }) togetherWith
                        (fadeOut(tween(160)) + slideOutHorizontally(tween(160)) { -it / 24 })
                },
                label = "tab-content"
            ) { tab ->
                when (tab) {
                    AppTab.Home -> HomeScreen(padding, onServices = { selectedTab = AppTab.Services }, onContact = { selectedTab = AppTab.Contact })
                    AppTab.Services -> ServicesScreen(padding, selectedService, onSelect = { selectedService = it }, onContact = { selectedTab = AppTab.Contact })
                    AppTab.Company -> CompanyScreen(padding)
                    AppTab.More -> MoreScreen(padding, selectedMorePage, onSelect = { selectedMorePage = it })
                    AppTab.Contact -> ContactScreen(padding)
                }
            }
        }

        AnimatedVisibility(
            visible = splashVisible,
            exit = fadeOut(tween(450)),
            modifier = Modifier.fillMaxSize()
        ) {
            SplashScreen()
        }
    }
}

@Composable
private fun SplashScreen() {
    val pulse by rememberInfiniteTransition(label = "splash-pulse").animateFloat(
        initialValue = 0.96f,
        targetValue = 1.04f,
        animationSpec = infiniteRepeatable(tween(1_050), RepeatMode.Reverse),
        label = "logo-pulse"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF102943), navy, Color(0xFF315C7D)))),
        contentAlignment = androidx.compose.ui.Alignment.Center
    ) {
        Column(horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(
                modifier = Modifier
                    .size(176.dp)
                    .scale(pulse)
                    .border(2.dp, Color(0xFFD8B65A).copy(alpha = 0.75f), CircleShape)
                    .background(Color.White.copy(alpha = 0.08f), CircleShape)
                    .padding(18.dp),
                contentAlignment = androidx.compose.ui.Alignment.Center
            ) {
                Image(
                    painter = painterResource(R.drawable.logo_symbol),
                    contentDescription = "Datta Guru Tech Solution logo",
                    modifier = Modifier.fillMaxSize(),
                    contentScale = ContentScale.Fit
                )
            }
            Text("Datta Guru Tech", style = MaterialTheme.typography.headlineSmall, color = Color.White, fontWeight = FontWeight.Bold)
            Text("Technology support for your business", style = MaterialTheme.typography.bodyMedium, color = Color.White.copy(alpha = 0.8f))
            LinearProgressIndicator(
                modifier = Modifier.padding(top = 8.dp).size(width = 92.dp, height = 3.dp),
                color = Color(0xFFD8B65A),
                trackColor = Color.White.copy(alpha = 0.2f)
            )
        }
    }
}

@Composable
private fun HomeScreen(padding: PaddingValues, onServices: () -> Unit, onContact: () -> Unit) {
    PageColumn(padding) {
        Image(
            painter = painterResource(R.drawable.logo_symbol),
            contentDescription = "Datta Guru Tech Solution logo",
            modifier = Modifier.fillMaxWidth().size(height = 188.dp).padding(vertical = 8.dp),
            contentScale = ContentScale.Fit
        )
        Text("DATTA GURU TECH SOLUTION", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
        Text("Technology support for your business", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Text("Practical IT infrastructure, cybersecurity advisory, governance, cloud, and support services.")
        ActionCard("Explore services", "See what we do and how each service can help.", onServices)
        ActionCard("Request a consultation", "Tell our team about your requirements.", onContact)
        InfoCard("Our approach", "We understand your requirements, agree a clear scope, and coordinate practical work with your team. Deliverables, timelines, and service expectations are confirmed in writing.")
    }
}

@Composable
private fun ServicesScreen(padding: PaddingValues, selected: Service?, onSelect: (Service?) -> Unit, onContact: () -> Unit) {
    PageColumn(padding) {
        Text(if (selected == null) "Our Services" else selected.title, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        if (selected == null) {
            Text("Explore each service to understand its scope, value, and approach.")
            serviceList.forEach { service ->
                ActionCard(service.title, service.what) { onSelect(service) }
            }
        } else {
            Text("What it is", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(selected.what)
            Text("Why it matters", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(selected.why)
            Text("How it works", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(selected.how)
            TextButton(onClick = { onSelect(null) }) { Text("Back to all services") }
            Button(onClick = onContact) { Text("Request a consultation") }
        }
    }
}

@Composable
private fun CompanyScreen(padding: PaddingValues) {
    PageColumn(padding) {
        Text("Company", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        InfoCard("Build environment", BuildConfig.APP_ENV)
        InfoCard("About us", "Datta Guru Tech Solution supports organizations with IT infrastructure, cybersecurity advisory, governance, cloud, and technical support services.")
        InfoCard("Leadership", "Shashank Deshpande, Founder. IT infrastructure specialist with 15+ years of experience supporting enterprise systems and SAP environments.")
        InfoCard("Our approach", "Practical engineering, security-conscious delivery, and clear written agreement on responsibilities, timelines, service levels, and costs.")
        InfoCard("Office", "407/408, A-Wing, Sagar Tech Plaza, Andheri Kurla Road, Sakinaka, Andheri (East), Mumbai 400072")
    }
}

@Composable
private fun ReviewsScreen(padding: PaddingValues, onBack: () -> Unit) {
    var state by remember { mutableStateOf<ReviewState>(ReviewState.Loading) }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        state = loadReviews()
    }

    PageColumn(padding) {
        Text("Client Reviews", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        when (val current = state) {
            ReviewState.Loading -> CircularProgressIndicator()
            is ReviewState.Failed -> {
                Text(current.message)
                TextButton(onClick = {
                    state = ReviewState.Loading
                    scope.launch { state = loadReviews() }
                }) { Text("Try again") }
            }
            is ReviewState.Loaded -> if (current.reviews.isEmpty()) {
                Text("No approved reviews are available yet.")
            } else {
                current.reviews.forEach { review ->
                    InfoCard(
                        review.name + if (review.company.isBlank()) "" else " · ${review.company}",
                        "${"★".repeat(review.rating.coerceIn(0, 5))}  ${review.comment}"
                    )
                }
            }
        }
        TextButton(onClick = onBack) { Text("Back to More") }
    }
}

@Composable
private fun MoreScreen(padding: PaddingValues, selectedPage: String?, onSelect: (String?) -> Unit) {
    when (selectedPage) {
        "Mobile Security" -> SecurityScreen(padding, onBack = { onSelect(null) })
        "Cybersecurity News" -> CyberNewsScreen(padding, onBack = { onSelect(null) })
        "FAQs" -> PageColumn(padding) {
            Text("Frequently Asked Questions", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            faqItems.forEach { (question, answer) -> InfoCard(question, answer) }
            TextButton(onClick = { onSelect(null) }) { Text("Back to More") }
        }
        "Client reviews" -> ReviewsScreen(padding, onBack = { onSelect(null) })
        "Privacy Notice" -> PageColumn(padding) {
            Text("Privacy Notice", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            InfoCard("Consultation enquiries", "The consultation form collects the details you provide so the team can respond to your enquiry. Do not include passwords or sensitive system details.")
            InfoCard("Your information", "Enquiry details are handled as described in the website privacy notice. Consent is requested before submission.")
            TextButton(onClick = { onSelect(null) }) { Text("Back to More") }
        }
        else -> PageColumn(padding) {
            Text("More", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            ActionCard("Cybersecurity News", "Read current security updates from around the world.") { onSelect("Cybersecurity News") }
            ActionCard("Mobile Security", "Use local file checks, batch history, report export, and organization support guidance.") { onSelect("Mobile Security") }
            ActionCard("Frequently Asked Questions", "Answers about projects, service levels, and engagement.") { onSelect("FAQs") }
            ActionCard("Client Reviews", "Read reviews approved for publication.") { onSelect("Client reviews") }
            ActionCard("Privacy Notice", "Review how consultation enquiries are handled.") { onSelect("Privacy Notice") }
        }
    }
}

@Composable
private fun CyberNewsScreen(padding: PaddingValues, onBack: () -> Unit) {
    var state by remember { mutableStateOf<NewsState>(NewsState.Loading) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    fun reload() {
        state = NewsState.Loading
        scope.launch { state = loadCyberNews() }
    }

    LaunchedEffect(Unit) { reload() }
    PageColumn(padding) {
        Text("Worldwide Cybersecurity News", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Text("Current updates from global publishers and national cyber security organisations across North America, Europe, the United Kingdom, Asia-Pacific, and Australia.")
        when (val current = state) {
            NewsState.Loading -> CircularProgressIndicator()
            is NewsState.Failed -> {
                Text(current.message)
                Button(onClick = ::reload) { Text("Try again") }
            }
            is NewsState.Loaded -> {
                Text("${current.sourceCount} source${if (current.sourceCount == 1) "" else "s"} available")
                current.articles.forEach { article ->
                    ActionCard("${article.source} · ${article.region}", article.title) {
                        try { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(article.url))) } catch (_: ActivityNotFoundException) { }
                    }
                }
            }
        }
        Text("News links open the original publisher. Verify important details with the source and your security team.", style = MaterialTheme.typography.bodySmall)
        TextButton(onClick = onBack) { Text("Back to More") }
    }
}

@Composable
private fun SecurityScreen(padding: PaddingValues, onBack: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var playStoreError by remember { mutableStateOf<String?>(null) }
    var scanResults by remember { mutableStateOf<List<FileScanResult>>(emptyList()) }
    var scanHistory by remember { mutableStateOf<List<FileScanResult>>(emptyList()) }
    var scanError by remember { mutableStateOf<String?>(null) }
    var scanning by remember { mutableStateOf(false) }
    var actionMessage by remember { mutableStateOf<String?>(null) }
    val filePicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        if (uris.isNotEmpty()) {
            scanning = true
            scanError = null
            actionMessage = null
            scope.launch {
                try {
                    val results = mutableListOf<FileScanResult>()
                    for (uri in uris) {
                        results += scanSelectedFile(context, uri)
                    }
                    scanResults = results
                    scanHistory = (results + scanHistory).take(20)
                } catch (error: Exception) {
                    scanResults = emptyList()
                    scanError = error.message ?: "The selected file could not be scanned."
                }
                scanning = false
            }
        }
    }

    PageColumn(padding) {
        Text("Mobile Security", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        InfoCard(
            "Free file safety scanner",
            "Choose one or more files from your device. The app calculates SHA-256 fingerprints and flags file types that commonly require extra care. This is not a device-wide antivirus scan and does not prove a file is safe."
        )
        Button(onClick = { filePicker.launch(arrayOf("*/*")) }, enabled = !scanning) {
            Text(if (scanning) "Scanning…" else "Choose a file to scan (or select multiple)")
        }
        scanError?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        if (scanResults.isNotEmpty()) {
            InfoCard("Silver batch scan", "${scanResults.size} file${if (scanResults.size == 1) "" else "s"} checked. ${scanHistory.size} result${if (scanHistory.size == 1) "" else "s"} are retained in this session.")
            scanResults.forEach { result ->
                InfoCard("${result.name} · ${result.sizeBytes} bytes", "SHA-256: ${result.sha256}")
                result.warnings.forEach { warning -> InfoCard("Review recommended", warning) }
            }
            Button(onClick = {
                val report = scanResults.joinToString("\n\n") { result ->
                    "${result.name}\nSize: ${result.sizeBytes} bytes\nSHA-256: ${result.sha256}\nWarnings: ${if (result.warnings.isEmpty()) "None detected locally" else result.warnings.joinToString(" | ")}"
                }
                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_SUBJECT, "Datta Guru Tech file scan report")
                    putExtra(Intent.EXTRA_TEXT, "Datta Guru Tech file scan report\n\n$report\n\nThis is not a malware verdict.")
                }
                context.startActivity(Intent.createChooser(shareIntent, "Share scan report"))
                actionMessage = "Gold report ready to share."
            }) { Text("Export Gold scan report") }
        }
        actionMessage?.let { Text(it, color = MaterialTheme.colorScheme.primary) }
        Button(onClick = {
            val baseUrl = BuildConfig.API_BASE_URL.trimEnd('/')
            if (baseUrl.isBlank()) {
                actionMessage = "Configure this environment website URL before requesting priority support."
            } else {
                try {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("$baseUrl/contact.html#enquiry")))
                    actionMessage = "Priority support request opened."
                } catch (_: ActivityNotFoundException) {
                    actionMessage = "No browser is available to open the priority support request."
                }
            }
        }) {
            Text("Platinum organization support")
        }
        InfoCard(
            "Free check with Google Play Protect",
            "Google Play Protect is Google’s built-in app protection. It checks apps when installed and periodically scans Android devices. This app opens Google Play only; it cannot start or read Play Protect scan results."
        )
        InfoCard(
            "Run a scan",
            "In Google Play, tap your profile picture → Play Protect → Scan. Review any warnings in Play Protect and follow Google's instructions. Keep Play Protect enabled."
        )
        Button(onClick = {
            val playStoreIntent = context.packageManager.getLaunchIntentForPackage("com.android.vending")
            if (playStoreIntent == null) {
                playStoreError = "Google Play Store is not available on this device. Open it manually if installed, or use the official Play Protect help page."
            } else {
                try {
                    context.startActivity(playStoreIntent)
                    playStoreError = null
                } catch (_: ActivityNotFoundException) {
                    playStoreError = "Google Play Store could not be opened. Open it manually or use the official Play Protect help page."
                }
            }
        }) {
            Text("Open Google Play Store")
        }
        playStoreError?.let { error ->
            Text(error, color = MaterialTheme.colorScheme.error)
        }
        TextButton(onClick = {
            try {
                context.startActivity(
                    Intent(
                        Intent.ACTION_VIEW,
                        Uri.parse("https://support.google.com/googleplay/answer/2812853?hl=en")
                    )
                )
            } catch (_: ActivityNotFoundException) {
                playStoreError = "No browser is available to open the Play Protect help page."
            }
        }) {
            Text("Google Play Protect help")
        }
        InfoCard(
            "Scanning limits",
            "Android restricts access to other apps and their private files. This app does not inspect installed apps or claim a clean scan result; Google Play Protect performs the device check."
        )
        securityTiers.forEach { tier ->
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(tier.name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    tier.features.forEach { feature -> Text("• $feature") }
                    Text(
                        when (tier.name) {
                            "Basic" -> "Available now · free"
                            "Silver", "Gold" -> "Available in this app · local only"
                            else -> "Organization setup · requires agreed service and backend"
                        },
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
        TextButton(onClick = onBack) { Text("Back to More") }
    }
}

private suspend fun scanSelectedFile(context: android.content.Context, uri: Uri): FileScanResult = withContext(Dispatchers.IO) {
    val resolver = context.contentResolver
    val name = resolver.query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) cursor.getString(0) else null
    } ?: uri.lastPathSegment ?: "Selected file"
    val warnings = mutableListOf<String>()
    val extension = name.substringAfterLast('.', "").lowercase()
    if (extension in setOf("apk", "exe", "msi", "bat", "cmd", "scr", "js", "vbs", "ps1", "jar", "dmg", "pkg", "sh", "docm", "xlsm")) {
        warnings += "This file type can execute code or contain active content. Open it only if you trust the source."
    }
    val digest = MessageDigest.getInstance("SHA-256")
    var size = 0L
    resolver.openInputStream(uri)?.use { input ->
        val buffer = ByteArray(8192)
        while (true) {
            val read = input.read(buffer)
            if (read < 0) break
            digest.update(buffer, 0, read)
            size += read
        }
    } ?: throw IOException("The selected file could not be opened.")
    FileScanResult(name, size, digest.digest().joinToString("") { "%02x".format(it.toInt() and 0xff) }, warnings)
}

@Composable
private fun ContactScreen(padding: PaddingValues) {
    val baseUrl = remember { BuildConfig.API_BASE_URL.trimEnd('/') }
    val contactUrl = remember { "$baseUrl/contact.html" }
    var loadError by remember { mutableStateOf(false) }
    var reloadKey by remember { mutableStateOf(0) }

    Column(modifier = Modifier.fillMaxSize().padding(padding)) {
        Text(
            "Consultation form",
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold
        )
        if (baseUrl.isBlank()) {
            Text("Website URL is not configured for ${BuildConfig.APP_ENV}. Set apiBaseUrl${BuildConfig.APP_ENV.replaceFirstChar { it.uppercase() }} in local.properties.")
        } else if (loadError) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("The contact form could not be loaded. Check your connection and try again.")
                Button(onClick = {
                    loadError = false
                    reloadKey += 1
                }) { Text("Reload form") }
            }
        }
        if (baseUrl.isNotBlank()) {
            key(reloadKey) {
                AndroidView(
                    modifier = Modifier.weight(1f),
                    factory = { context ->
                        WebView(context).apply {
                            settings.javaScriptEnabled = true
                            settings.domStorageEnabled = false
                            webViewClient = object : WebViewClient() {
                                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                                    val uri = request.url
                                    if (uri.scheme == "https" && uri.host == Uri.parse(baseUrl).host) return false
                                    if (uri.scheme == "tel" || uri.scheme == "mailto" || uri.scheme == "https") {
                                        try {
                                            context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                                        } catch (_: ActivityNotFoundException) {
                                            loadError = true
                                        }
                                    }
                                    return true
                                }

                                override fun onReceivedError(view: WebView, request: WebResourceRequest, error: android.webkit.WebResourceError) {
                                    if (request.isForMainFrame) loadError = true
                                }
                            }
                            loadUrl(contactUrl)
                        }
                    },
                    update = { webView ->
                        if (!loadError && webView.url == null) webView.loadUrl(contactUrl)
                    }
                )
            }
        }
    }
}

@Composable
private fun PageColumn(padding: PaddingValues, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        content = content
    )
}

@Composable
private fun ActionCard(title: String, summary: String, onClick: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
        onClick = onClick
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(summary)
            Text("Learn more  →", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelLarge)
        }
    }
}

@Composable
private fun InfoCard(title: String, description: String) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(description)
        }
    }
}

private suspend fun loadReviews(): ReviewState = withContext(Dispatchers.IO) {
    if (BuildConfig.API_BASE_URL.isBlank()) {
        return@withContext ReviewState.Failed(
            "Website URL is not configured for ${BuildConfig.APP_ENV}. Set apiBaseUrl${BuildConfig.APP_ENV.replaceFirstChar { it.uppercase() }} in local.properties."
        )
    }
    val connection = URL("${BuildConfig.API_BASE_URL.trimEnd('/')}/api/reviews").openConnection() as HttpURLConnection
    try {
        connection.requestMethod = "GET"
        connection.connectTimeout = 10_000
        connection.readTimeout = 10_000
        connection.setRequestProperty("Accept", "application/json")
        if (connection.responseCode !in 200..299) {
            throw IOException("The review service is temporarily unavailable.")
        }
        val json = JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
        val reviews = json.getJSONArray("reviews")
        val parsed = (0 until reviews.length()).map { index ->
            val item = reviews.getJSONObject(index)
            ClientReview(
                name = item.optString("name", "Client"),
                company = item.optString("company", ""),
                rating = item.optInt("rating", 0),
                comment = item.optString("comment", "")
            )
        }
        ReviewState.Loaded(parsed)
    } catch (error: IOException) {
        ReviewState.Failed(error.message ?: "Client reviews are temporarily unavailable.")
    } catch (error: JSONException) {
        ReviewState.Failed("Client reviews could not be read. Please try again later.")
    } finally {
        connection.disconnect()
    }
}

private suspend fun loadCyberNews(): NewsState = withContext(Dispatchers.IO) {
    if (BuildConfig.API_BASE_URL.isBlank()) {
        return@withContext NewsState.Failed("Website URL is not configured for ${BuildConfig.APP_ENV}. Set the HTTPS website origin before loading news.")
    }
    val connection = URL("${BuildConfig.API_BASE_URL.trimEnd('/')}/api/cyber-news").openConnection() as HttpURLConnection
    try {
        connection.requestMethod = "GET"
        connection.connectTimeout = 10_000
        connection.readTimeout = 10_000
        connection.setRequestProperty("Accept", "application/json")
        if (connection.responseCode !in 200..299) throw IOException("Cybersecurity news is temporarily unavailable.")
        val json = JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
        val articlesJson = json.getJSONArray("articles")
        val articles = (0 until articlesJson.length()).map { index ->
            val item = articlesJson.getJSONObject(index)
            NewsArticle(item.optString("title"), item.optString("url"), item.optString("source"), item.optString("region"), item.optString("publishedAt").ifBlank { null })
        }
        val sources = json.optJSONArray("sources")
        NewsState.Loaded(articles, (0 until (sources?.length() ?: 0)).count { sources?.getJSONObject(it)?.optBoolean("available") == true })
    } catch (error: IOException) {
        NewsState.Failed(error.message ?: "Cybersecurity news is temporarily unavailable.")
    } catch (error: JSONException) {
        NewsState.Failed("Cybersecurity news could not be read. Please try again later.")
    } finally {
        connection.disconnect()
    }
}
