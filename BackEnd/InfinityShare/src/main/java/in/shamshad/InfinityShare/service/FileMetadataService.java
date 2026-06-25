package in.shamshad.InfinityShare.service;

import in.shamshad.InfinityShare.DTO.FileMetadataDTO;
import in.shamshad.InfinityShare.document.FileMetadataDocument;
import in.shamshad.InfinityShare.document.ProfileDocument;
import in.shamshad.InfinityShare.repository.FileMetadataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileMetadataService {
    private final ProfileService profileService;
    private final UserCreditService userCreditService;

    private final FileMetadataRepository fileMetadataRepository;

    public List<FileMetadataDTO> uploadFiles(MultipartFile[] files) throws IOException {

        ProfileDocument currentProfile = profileService.getCurrentProfile();
        if (currentProfile == null) {
            throw new RuntimeException("Profile not found for authenticated user");
        }
        List<FileMetadataDocument> savedFiles = new ArrayList<>();
        if (!userCreditService.hasEnoughCredits(files.length)) {
            throw new RuntimeException("Not enough credits to upload. Please purchase more credits");
        }

        Path uploadPath = Paths.get("upload").toAbsolutePath().normalize();
        Files.createDirectories(uploadPath);

        for (MultipartFile file : files) {
            String fileName = UUID.randomUUID() + "." + StringUtils.getFilenameExtension(file.getOriginalFilename());
            Path targetLocation = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            FileMetadataDocument fileMetadata = FileMetadataDocument.builder()
                    .fileLocation(targetLocation.toString())
                    .name(file.getOriginalFilename())
                    .size(file.getSize())
                    .type(file.getContentType())
                    .clerkId(currentProfile.getClerkId())
                    .isPublic(false)
                    .uploadedAt(LocalDateTime.now())
                    .build();

            userCreditService.consumeCredit();
            savedFiles.add(fileMetadataRepository.save(fileMetadata));
        }

        return savedFiles.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private FileMetadataDTO mapToDTO(FileMetadataDocument fileMetadataDocument) {
        return FileMetadataDTO.builder()
                .id(fileMetadataDocument.getId())
                .fileLocation(fileMetadataDocument.getFileLocation())
                .name(fileMetadataDocument.getName())
                .size(fileMetadataDocument.getSize())
                .type(fileMetadataDocument.getType())
                .clerkId(fileMetadataDocument.getClerkId())
                .isPublic(fileMetadataDocument.getIsPublic())
                .uploadedAt(fileMetadataDocument.getUploadedAt())
                .build();
    }

    public List<FileMetadataDTO> getFiles() {
        ProfileDocument currentProfile = profileService.getCurrentProfile();
        if (currentProfile == null) {
            throw new RuntimeException("Profile not found for authenticated user");
        }
        List<FileMetadataDocument> files = fileMetadataRepository.findByClerkId(currentProfile.getClerkId());
        return files.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public FileMetadataDTO getPublicFile(String id) {
        Optional<FileMetadataDocument> fileOptional = fileMetadataRepository.findById(id);
        if (fileOptional.isEmpty() || !fileOptional.get().getIsPublic()) {
            throw new RuntimeException("Unable to get the file");
        }

        FileMetadataDocument document = fileOptional.get();
        return mapToDTO(document);
    }

    public FileMetadataDTO getDownloadableFile(String id) {
        FileMetadataDocument file = fileMetadataRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        // If the file is public, allow download without auth check
        if (Boolean.TRUE.equals(file.getIsPublic())) {
            return mapToDTO(file);
        }

        // Private file — only the owner can download it
        ProfileDocument currentProfile = profileService.getCurrentProfile();
        if (currentProfile == null || !file.getClerkId().equals(currentProfile.getClerkId())) {
            throw new RuntimeException("Access denied: this file is private");
        }

        return mapToDTO(file);
    }

    public void deleteFile(String id) {
        ProfileDocument currentProfile = profileService.getCurrentProfile();
        if (currentProfile == null) {
            throw new RuntimeException("Profile not found for authenticated user");
        }

        FileMetadataDocument file = fileMetadataRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found with id: " + id));

        if (!file.getClerkId().equals(currentProfile.getClerkId())) {
            throw new RuntimeException("File does not belong to the current user");
        }

        try {
            // Resolve using just the filename against the current upload dir
            // (stored path may be from a different machine/directory)
            String fileName = Paths.get(file.getFileLocation()).getFileName().toString();
            Path filePath = Paths.get("upload").toAbsolutePath().normalize().resolve(fileName);
            Files.deleteIfExists(filePath);
            fileMetadataRepository.deleteById(id);
        } catch (IOException e) {
            throw new RuntimeException("Unable to delete physical file: " + e.getMessage());
        } catch (Exception e) {
            throw new RuntimeException("Unable to delete file metadata: " + e.getMessage());
        }
    }

    public FileMetadataDTO togglePublic(String id){
        FileMetadataDocument file = fileMetadataRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found with id: "));
        file.setIsPublic(!file.getIsPublic());
        fileMetadataRepository.save(file);
        return mapToDTO(file);
    }

}